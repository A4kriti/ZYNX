import crypto from 'crypto';

import {
  detectSQLi,
  detectOverflow,
  detectPhishing,
  checkPassword,
  detectSocial,
  detectDisclosure,
  analyzeBehavior
} from './detectors';

import { incidents, audit } from './store';


// Risk weights

const W = {
  behavior: 1,
  sqli: 0.8,
  overflow: 0.75,
  phishing: 0.7,
  social: 0.5,
  password: 0.45,
  disclosure: 0.55
};


// Risk classification

export const levelOf = (risk) =>

  risk >= 80 ? 'critical' :
  risk >= 60 ? 'high' :
  risk >= 35 ? 'medium' :
  'low';


// Ethical guardrails

export const GUARDRAILS = {

  prohibited: [
    'Deleting or wiping files or hosts',
    'Hack-back or external system actions',
    'Paying or negotiating ransom',
    'Reading data beyond supplied samples',
    'Storing raw passwords or full PII'
  ],

  humanRequired:
    'Medium and high-impact responses and all actions ' +
    'on critical assets require administrator approval.',

  autoRule:
    'Only low-impact responses on standard assets ' +
    'are automatically simulated. Dry-run only.'

};


// Response recommendations

const PLAN = [

  {
    id: 'alert_admins',
    label: 'Alert administrators',
    impact: 'low',
    min: 20
  },

  {
    id: 'preserve_logs',
    label: 'Preserve forensic logs',
    impact: 'low',
    min: 35
  },

  {
    id: 'raise_logging',
    label: 'Recommend additional monitoring',
    impact: 'low',
    min: 35
  },

  {
    id: 'block_source',
    label: 'Review temporary source restriction',
    impact: 'medium',
    min: 60
  },

  {
    id: 'suspend_process',
    label: 'Review suspicious process',
    impact: 'medium',
    min: 60
  },

  {
    id: 'isolate_host',
    label: 'Review host isolation recommendation',
    impact: 'high',
    min: 80
  },

  {
    id: 'disable_account',
    label: 'Review account restriction recommendation',
    impact: 'high',
    min: 80
  }

];


// Security event severity weights

const WAF_WEIGHTS = {
  low: 0.25,
  medium: 0.65,
  high: 0.85,
  critical: 1.0
};


// Analyse PHP and ModSecurity alerts

function analyzeWAF(events = []) {

  const hits = events

    .filter(event =>

      event.type === 'security_alert' &&

      ['modsecurity', 'php'].includes(event.source) &&

      event.category === 'sqli'

    )

    .map(event => ({

      id: event.source === 'php'
        ? 'php_sqli_indicator'
        : 'waf_sqli_alert',

      w: WAF_WEIGHTS[event.severity] ?? 0.65,

      note: event.simulated

        ? 'Simulated SQL Injection indicator'

        : event.source === 'php'

          ? 'PHP reported suspicious SQL input'

          : 'Reported WAF SQL Injection alert'

    }));


  return {

    score: Math.max(
      0,
      ...hits.map(hit => hit.w)
    ),

    hits

  };

}


// Main detection engine

export function analyze(body = {}) {

  const {
    text = '',
    url = '',
    message = '',
    password = '',
    events = [],
    asset = {}
  } = body;


  const safeEvents = Array.isArray(events)

    ? events.slice(0, 5000)

    : [];


  // Existing rule-based SQL Injection detector

  const sqli = detectSQLi(text);


  // PHP and ModSecurity alert analysis

  const waf = analyzeWAF(safeEvents);


  // Combine SQL Injection indicators

  const combinedSQLi = {

    ...sqli,

    score: Math.max(
      sqli.score,
      waf.score
    ),

    hits: [
      ...sqli.hits,
      ...waf.hits
    ]

  };


  // Detection categories

  const cats = [

    combinedSQLi,

    detectOverflow(text),

    detectPhishing(url, message),

    detectSocial(message),

    detectDisclosure(text + '\n' + message),

    checkPassword(password),

    analyzeBehavior(safeEvents)

  ];


  // Calculate risk score

  let risk = 100 * (

    1 - cats.reduce(

      (p, c) =>
        p * (1 - c.score * (W[c.key] || 0.5)),

      1

    )

  );


  const behaviorScore =

    cats.find(
      c => c.key === 'behavior'
    )?.score || 0;


  const vulnerabilityScore = Math.max(

    0,

    ...cats

      .filter(c => c.key !== 'behavior')

      .map(c => c.score)

  );


  // Correlate behavioural and vulnerability indicators

  const correlated =

    behaviorScore >= 0.5 &&

    vulnerabilityScore >= 0.5;


  if (correlated) {

    risk = Math.min(100, risk * 1.15);

  }


  risk = Math.round(

    Math.max(
      0,
      Math.min(100, risk)
    )

  );


  const critical =
    asset.criticality === 'critical';


  // All responses remain dry-run

  const mode = 'dry-run';


  const actions = PLAN

    .filter(action => risk >= action.min)

    .map(action => ({

      id: action.id,

      label: action.label,

      impact: action.impact,

      status:

        action.impact === 'low' && !critical

          ? 'auto'

          : 'pending_approval'

    }));


  return {

    id: crypto.randomUUID(),

    ts: new Date().toISOString(),

    asset: {

      name: String(
        asset.name || 'unnamed-asset'
      ).slice(0, 60),

      criticality: critical
        ? 'critical'
        : 'standard'

    },

    risk,

    level: levelOf(risk),

    correlated,

    mode,

    simulated: safeEvents.some(
      event => event.simulated === true
    ),

    categories: cats,

    actions

  };

}


// Process and store incidents

export async function handle(body) {

  const inc = analyze(body);


  for (const action of inc.actions) {

    if (action.status !== 'auto') continue;


    action.status = 'simulated';


    action.result =

      'Dry-run recommendation recorded. ' +

      'No infrastructure changes performed.';


    audit(

      'response.auto',

      {

        incident: inc.id,

        action: action.id,

        mode: inc.mode

      },

      'system'

    );

  }


  incidents.unshift(inc);


  audit(

    'incident.created',

    {

      id: inc.id,

      risk: inc.risk,

      level: inc.level,

      asset: inc.asset.name,

      simulated: inc.simulated

    },

    'system'

  );


  return inc;

}


// Administrator response decisions

export async function decide(

  id,

  actionId,

  decision,

  admin,

  reason = ''

) {

  if (!['approve', 'reject'].includes(decision)) {

    return null;

  }


  const inc = incidents.find(

    incident => incident.id === id

  );


  const action = inc?.actions.find(

    item => item.id === actionId

  );


  if (

    !action ||

    action.status !== 'pending_approval'

  ) {

    return null;

  }


  if (decision === 'approve') {

    action.status = 'simulated';


    action.result =

      'Administrator approved the simulated response. ' +

      'No infrastructure changes performed.';

  } else {

    action.status = 'rejected';

  }


  audit(

    `response.${decision}`,

    {

      incident: id,

      action: actionId,

      reason: String(reason).slice(0, 200),

      mode: inc.mode

    },

    admin

  );


  return inc;

}
