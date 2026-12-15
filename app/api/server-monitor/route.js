import { NextResponse } from 'next/server';

import {
  timingSafeEqual,
  randomUUID
} from 'node:crypto';

import { normalize } from '../../../lib/ingest';
import { handle } from '../../../lib/engine';
import { ASSETS } from '../../../lib/assets';
import { verifyToken, COOKIE } from '../../../lib/auth';

import {
  touchSource,
  touchAsset,
  audit
} from '../../../lib/store';


export const runtime = 'nodejs';

export const dynamic = 'force-dynamic';


// Live event storage

const liveEvents =
  globalThis.__govshieldLiveEvents ??= [];


// Validate API key

function validKey(received) {

  const expected =
    process.env.SERVER_MONITOR_KEY;

  if (!expected || !received) {

    return false;

  }

  const a = Buffer.from(received);
  const b = Buffer.from(expected);

  return (

    a.length === b.length &&

    timingSafeEqual(a, b)

  );

}


// GET: Retrieve live events

export async function GET(request) {

  const admin = await verifyToken(

    request.cookies.get(COOKIE)?.value

  );


  if (!admin) {

    return NextResponse.json(

      { error: 'Unauthorized' },

      { status: 401 }

    );

  }


  console.log(
    '[GET] Stored events:',
    liveEvents.length
  );


  return NextResponse.json(

    {

      success: true,

      total: liveEvents.length,

      events: liveEvents.slice(0, 50)

    },

    {

      headers: {
        'Cache-Control': 'no-store'
      }

    }

  );

}


// POST: Receive server security events

export async function POST(request) {

  try {

    // Verify API key

    const key =
      request.headers.get('x-ingest-key');


    if (!validKey(key)) {

      return NextResponse.json(

        {
          error: 'Unauthorized monitoring source'
        },

        { status: 401 }

      );

    }


    // Receive request body

    const body = await request.json();

    const {
      source,
      rows,
      asset
    } = body;


    // Validate monitoring source

    if (

      !['apache', 'modsecurity', 'php']
        .includes(source)

    ) {

      return NextResponse.json(

        { error: 'Unsupported data source' },

        { status: 400 }

      );

    }


    // Validate server asset

    const registeredAsset = ASSETS.find(

      item => item.name === asset?.name

    );


    if (!registeredAsset) {

      return NextResponse.json(

        { error: 'Unknown server asset' },

        { status: 400 }

      );

    }


    // Validate event batch

    if (

      !Array.isArray(rows) ||

      rows.length === 0 ||

      rows.length > 100

    ) {

      return NextResponse.json(

        {

          error: 'Provide between 1 and 100 events'

        },

        { status: 400 }

      );

    }


    // Validate individual events

    const validRows = rows.every(row => {

      if (

        !row ||

        typeof row !== 'object' ||

        typeof row.simulated !== 'boolean'

      ) {

        return false;

      }


      // PHP security event validation

      if (source === 'php') {

       const validCategory =

  (
    row.category === 'Invalid Input' &&
    row.severity === 'low'
  ) ||

  (
    row.category === 'Suspected SQL Injection' &&
    ['low', 'medium'].includes(row.severity)
  );


        return (

          validCategory &&

          row.source === 'php' &&

          row.asset === registeredAsset.name &&

          row.status === 'Rejected' &&

          typeof row.timestamp === 'string' &&

          Number.isFinite(
            Date.parse(row.timestamp)
          )

        );

      }


      // ModSecurity alert validation

      if (source === 'modsecurity') {

        return (

          row.category === 'SQL Injection' &&

          ['low', 'medium', 'high', 'critical']
            .includes(row.severity)

        );

      }


      // Apache event validation

      return (

        typeof row.method === 'string' &&

        /^[A-Z]{1,10}$/.test(row.method) &&

        Number.isInteger(row.status) &&

        row.status >= 100 &&

        row.status <= 599

      );

    });


    if (!validRows) {

      return NextResponse.json(

        { error: 'Invalid event metadata' },

        { status: 400 }

      );

    }


    console.log('---------------------------');

    console.log('[POST] Source:', source);

    console.log(
      '[POST] Received events:',
      rows.length
    );


    const createdIncidents = [];


    // Process individual events

    for (const row of rows) {

      const data = normalize(source, [row]);


      // Identify security alerts

      const isSecurityAlert =

        data.events.some(event =>

          event.type === 'security_alert' &&

          event.category === 'sqli'

        );


      // Generate security incidents

      if (isSecurityAlert) {

        const incident = await handle({

          events: data.events,

          text: data.text,

          asset: registeredAsset

        });


        if (incident) {

          createdIncidents.push(incident);

        }

      }


      // Store live events for dashboard

      liveEvents.unshift({

        id: randomUUID(),

        time: source === 'php'

          ? new Date(row.timestamp).toISOString()

          : new Date().toISOString(),

        source,

        server: registeredAsset.name,

        method: source === 'apache'
          ? row.method
          : '-',

        status: source === 'apache'
          ? row.status
          : null,

        category: source === 'apache'
          ? 'HTTP Activity'
          : row.category,

        severity: source === 'apache'
          ? 'info'
          : row.severity,

        disposition: source === 'php'
          ? row.status
          : null,

        simulated: row.simulated

      });

    }


    // Retain latest 200 events

    if (liveEvents.length > 200) {

      liveEvents.length = 200;

    }


    // Update monitoring statistics

    touchSource(source, rows.length);

    touchAsset(registeredAsset.name);


    // Create audit record

    audit(

      'server.events.received',

      {

        source,

        asset: registeredAsset.name,

        received: rows.length,

        incidents: createdIncidents.length,

        simulated: rows.filter(

          row => row.simulated

        ).length

      },

      'system'

    );


    console.log(
      '[POST] Stored events:',
      liveEvents.length
    );


    console.log(
      '[POST] Incidents created:',
      createdIncidents.length
    );


    console.log('---------------------------');


    // Return successful response

    return NextResponse.json(

      {

        success: true,

        source,

        received: rows.length,

        totalStored: liveEvents.length,

        incidentsCreated: createdIncidents.length,

        incidents: createdIncidents

      },

      { status: 201 }

    );


  } catch (error) {

    console.error(
      '[POST] Monitoring error:',
      error.name
    );


    return NextResponse.json(

      {

        error: 'Unable to process server events'

      },

      { status: 500 }

    );

  }

}

