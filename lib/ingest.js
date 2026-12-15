const base = (p = '') =>
  String(p).split(/[\\/]/).pop();

export function normalize(source, rows = []) {

  const events = [];
  let text = '';

  if (!Array.isArray(rows)) {
    return { events, text };
  }

  for (const r of rows.slice(0, 5000)) {

    if (!r || typeof r !== 'object') continue;

    const parsedTime = Date.parse(
      r.UtcTime || r.ts || r.timestamp
    );

    const t =
      typeof r.t === 'number' && Number.isFinite(r.t)
        ? r.t
        : Number.isFinite(parsedTime)
          ? parsedTime
          : Date.now();


    // 1. Windows Sysmon

    if (source === 'sysmon') {

      const id = Number(r.EventID);

      if (id === 1) {
        events.push({
          type: 'proc',
          t,
          parent: base(r.ParentImage),
          proc: base(r.Image),
          cmd: r.CommandLine || ''
        });
      }

      if (id === 11) {

        events.push({
          type: 'file_create',
          t,
          path: r.TargetFilename || ''
        });

        if (r.OldName) {
          events.push({
            type: 'file_rename',
            t,
            path: r.TargetFilename || ''
          });
        }

        if (typeof r.Entropy === 'number') {
          events.push({
            type: 'file_write',
            t,
            entropy: r.Entropy
          });
        }
      }

      if (id === 3) {
        events.push({
          type: 'net',
          t,
          host: r.DestinationIp,
          port: Number(r.DestinationPort)
        });
      }
    }


    // 2. Oracle database

    else if (source === 'oracle') {

      text += String(
        r.SQL_TEXT || r.sql || ''
      ) + '\n';

    }


    // 3. Firewall

    else if (source === 'firewall') {

      events.push({
        type: 'net',
        t,
        host: r.dst_ip,
        port: Number(r.dst_port)
      });

    }


    // 4. Zeek network monitoring

    else if (source === 'zeek') {

      events.push({
        type: 'net',
        t,
        host: r['id.resp_h'],
        port: Number(r['id.resp_p'])
      });

    }


    // 5. Apache web server

    else if (source === 'apache') {

      events.push({
        type: 'http',
        source: 'apache',
        t,
        method: String(r.method || '').slice(0, 10),
        status: Number(r.status),
        simulated: r.simulated === true
      });

    }


    // 6. ModSecurity alerts

    else if (source === 'modsecurity') {

      const category = String(
        r.category || ''
      ).toLowerCase();

      if (category === 'sql injection') {

        events.push({
          type: 'security_alert',
          source: 'modsecurity',
          category: 'sqli',
          severity: String(
            r.severity || 'medium'
          ).toLowerCase(),
          simulated: r.simulated === true,
          t
        });

      }

    }


    // 7. PHP application security events

    else if (source === 'php') {

      if (
        r.category === 'Suspected SQL Injection' &&
        r.status === 'Rejected'
      ) {

        events.push({
          type: 'security_alert',
          source: 'php',
          category: 'sqli',
          severity: ['low', 'medium'].includes(r.severity)
  ? r.severity
  : 'medium',
          status: 'rejected',
          simulated: r.simulated === true,
          t
        });

      } else if (
        r.category === 'Invalid Input' &&
        r.status === 'Rejected'
      ) {

        events.push({
          type: 'input_validation',
          source: 'php',
          category: 'invalid_input',
          severity: 'low',
          status: 'rejected',
          simulated: r.simulated === true,
          t
        });

      }

    }

  }

  return { events, text };

}
