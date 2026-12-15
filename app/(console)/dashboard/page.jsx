'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

import {
  Card,
  Badge,
  Page,
  Empty,
  LV,
  useSummary,
  ago
} from '../../../components/ui';

import LiveServerActivity from '../../../components/LiveServerActivity';


// Detection Trend Chart

function Trend({ data = [] }) {

  const path = useRef(null);

  const W = 600;
  const H = 180;

  const max = Math.max(
    4,
    ...data.map(d => d.n)
  );

  const pts = data.map((d, i) => [
    25 + i * ((W - 50) / Math.max(data.length - 1, 1)),
    H - 25 - (d.n / max) * (H - 50)
  ]);

  const line = pts.map((p, i) =>
    (i ? 'L' : 'M') + p[0] + ' ' + p[1]
  ).join(' ');

  useLayoutEffect(() => {

    if (!path.current) return;

    const animation = gsap.fromTo(
      path.current,
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        duration: 1.2,
        ease: 'power2.out'
      }
    );

    return () => animation.kill();

  }, [line]);

  return (

    <div className="w-full min-w-0 overflow-x-auto">

      <svg
        viewBox={`0 0 ${W} ${H + 20}`}
        className="w-full min-w-[280px] h-auto"
        role="img"
        aria-label="Incidents over the last seven days"
      >

        {[0, 0.5, 1].map(f => (

          <line
            key={f}
            x1="25"
            x2={W - 25}
            y1={H - 25 - f * (H - 50)}
            y2={H - 25 - f * (H - 50)}
            style={{ stroke: 'rgb(var(--line))' }}
          />

        ))}

        <path
          ref={path}
          d={line}
          pathLength="1"
          strokeDasharray="1"
          fill="none"
          style={{ stroke: 'rgb(var(--accent))' }}
          strokeWidth="2.5"
        />

        {pts.map((p, i) => (

          <g key={i}>

            <circle
              cx={p[0]}
              cy={p[1]}
              r="3.5"
              style={{ fill: 'rgb(var(--accent))' }}
            />

            <text
              x={p[0]}
              y={H + 10}
              textAnchor="middle"
              fontSize="12"
              style={{ fill: 'rgb(var(--mute))' }}
            >
              {data[i].day}
            </text>

          </g>

        ))}

      </svg>

    </div>

  );
}


// Main Dashboard

export default function Dashboard() {

  const [d] = useSummary();

  if (!d) {
    return <Empty>Loading Dashboard...</Empty>;
  }


  // Statistics

  const stat = [

    [
      'Total threats detected',
      d.total,
      'text-accent'
    ],

    [
      'Threats blocked / contained',
      d.blocked,
      'text-accent2'
    ],

    [
      'Registered servers',
      d.servers.length,
      'text-white'
    ],

    [
      'Monitoring status',
      d.live ? 'LIVE' : 'IDLE',
      d.live
        ? 'text-accent'
        : 'text-mute'
    ]

  ];


  return (

    <Page
      title="Welcome, System Administrator"
      sub="Monitor ransomware threats and manage your network security."
    >

      <div className="w-full min-w-0 space-y-5 sm:space-y-6">


        {/* Statistics Cards */}

        <div
          className="grid grid-cols-1
          sm:grid-cols-2
          2xl:grid-cols-4
          gap-3 sm:gap-4"
        >

          {stat.map(([label, value, color]) => (

            <Card key={label}>

              <p className="text-xs sm:text-sm text-mute">
                {label}
              </p>

              <p
                className={`font-head
                text-2xl sm:text-3xl xl:text-4xl
                mt-2 break-words ${color}`}
              >
                {value}
              </p>

            </Card>

          ))}

        </div>


        {/* Threat Severity and Chart */}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

          <div className="min-w-0">

            <Card
              title="Threat severity"
              sub="Incidents by risk level"
            >

              {Object.entries(d.levels).map(([level, count]) => (

                <div key={level} className="mb-4">

                  <div className="flex justify-between text-sm capitalize">

                    <span>{level}</span>

                    <span>{count}</span>

                  </div>

                  <div className="h-2 bg-line rounded-full mt-2">

                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${d.total
                          ? count / d.total * 100
                          : 0}%`,
                        background: LV[level]
                      }}
                    />

                  </div>

                </div>

              ))}

            </Card>

          </div>


          <div className="min-w-0">

            <Card
              title="Ransomware detection trend"
              sub="Incidents over the last seven days"
            >

              <Trend data={d.trend} />

            </Card>

          </div>

        </div>


        {/* Recent Security Alerts */}

        <Card title="Recent security alerts">

          {d.alerts.length === 0 ? (

            <Empty>
              No security incidents detected yet.
            </Empty>

          ) : (

            d.alerts.slice(0, 5).map(alert => (

              <div
                key={alert.id}
                className="flex flex-col sm:flex-row
                sm:items-center justify-between
                gap-3 py-4 border-t border-line"
              >

                <div className="min-w-0">

                  <div className="break-words font-medium">
                    {alert.title}
                  </div>

                  <div className="text-xs text-mute mt-1">
                    {alert.asset} · {ago(alert.ts)}
                  </div>

                </div>

                <div className="shrink-0">
                  <Badge level={alert.level} />
                </div>

              </div>

            ))

          )}

        </Card>


        {/* Live Server Activity */}

        <div className="min-w-0">

          <LiveServerActivity />

        </div>


        {/* Recent System Activity */}

        <Card title="Recent system activity">

          {d.audit.length === 0 ? (

            <Empty>No system activity recorded.</Empty>

          ) : (

            d.audit.slice(0, 5).map(event => (

              <div
                key={event.hash}
                className="flex flex-col sm:flex-row
                sm:justify-between gap-2
                py-3 border-t border-line text-sm"
              >

                <span className="break-words">

                  {event.event}

                  <span className="text-mute">
                    {' '}by {event.actor}
                  </span>

                </span>

                <span className="text-mute shrink-0">

                  {new Date(event.ts).toLocaleTimeString()}

                </span>

              </div>

            ))

          )}

        </Card>

      </div>

    </Page>

  );
}