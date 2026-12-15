'use client';

import { useEffect, useState } from 'react';

export default function LiveServerActivity() {

  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);


  // Automatically fetch server events

  useEffect(() => {

    let active = true;
    let timer;

    const controller = new AbortController();

    async function fetchEvents() {

      try {

        const response = await fetch(
          '/api/server-monitor',
          {
            cache: 'no-store',
            signal: controller.signal
          }
        );

        // Handle expired admin session
if (response.status === 401) {
  active = false;
  setEvents([]);
  setTotal(0);

  window.location.replace('/login');
  return;
}

// Handle other API errors
if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}

        const data = await response.json();

        if (active) {

          setEvents(
            Array.isArray(data.events)
              ? data.events
              : []
          );

          setTotal(data.total || 0);
          setLastUpdated(new Date());
          setError('');

        }

      } catch (err) {

        if (active) {
          setError(err.message);
        }

      } finally {

        if (active) {

          setLoading(false);

          timer = setTimeout(
            fetchEvents,
            3000
          );

        }

      }

    }

    fetchEvents();

    return () => {

      active = false;

      clearTimeout(timer);

      controller.abort();

    };

  }, []);


  // HTTP status colours

  function statusColor(status) {

    if (status >= 500) {
      return 'text-red-400';
    }

    if (status >= 400) {
      return 'text-orange-400';
    }

    if (status >= 300) {
      return 'text-yellow-400';
    }

    return 'text-purple-400';

  }


  // Severity colours

  function severityColor(severity) {

    switch (severity) {

      case 'critical':
        return 'text-red-500';

      case 'high':
        return 'text-red-400';

      case 'medium':
        return 'text-orange-400';

      case 'low':
        return 'text-yellow-400';

      default:
        return 'text-purple-400';

    }

  }


  // Event statistics

  const stats = [

    {
      title: 'Retained Events',
      value: total
    },

    {
      title: 'Recent HTTP Events',
      value: events.filter(
        event => event.source === 'apache'
      ).length
    },

    {
      title: 'Recent WAF Alerts',
      value: events.filter(
        event => event.source === 'modsecurity'
      ).length
    }

  ];


  return (

    <section
      className="w-full min-w-0 rounded-xl
      border border-[#29253a]
      bg-[#13121c] p-3 sm:p-5"
    >


      {/* Header */}

      <div
        className="flex flex-col sm:flex-row
        sm:items-center justify-between
        gap-3 mb-5"
      >

        <div>

          <h2 className="text-base sm:text-lg font-semibold text-white">
            Live Server Activity
          </h2>

          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Real-time server events and security alerts
          </p>

        </div>

        <span
          className={`text-xs sm:text-sm ${
            error
              ? 'text-red-400'
              : 'text-purple-400'
          }`}
        >

          {loading
            ? 'Connecting...'
            : error
              ? 'Disconnected'
              : 'Auto Refresh'}

        </span>

      </div>


      {/* Statistics Cards */}

      <div
        className="grid grid-cols-1
        sm:grid-cols-2 lg:grid-cols-3
        gap-3 mb-5"
      >

        {stats.map(item => (

          <div
            key={item.title}
            className="rounded-lg border
            border-[#29253a]
            bg-[#191622] p-4"
          >

            <p className="text-xs sm:text-sm text-gray-400">
              {item.title}
            </p>

            <h3 className="text-2xl sm:text-3xl text-purple-400 mt-2">
              {item.value}
            </h3>

          </div>

        ))}

      </div>


      {/* Error Message */}

      {error && (

        <div
          className="mb-4 p-3 rounded-lg
          bg-red-950/30 border border-red-900
          text-red-400 text-sm break-words"
        >

          Monitoring error: {error}

        </div>

      )}


      {/* Desktop Table */}

      <div className="hidden xl:block overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead className="text-gray-400">

            <tr>

              {[
                'Time',
                'Source',
                'Server',
                'Method',
                'Status',
                'Event',
                'Severity',
                'Mode'
              ].map(title => (

                <th key={title} className="p-3">

                  {title}

                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {events.map(event => (

              <tr
                key={event.id}
                className="border-t border-[#29253a]
                hover:bg-purple-950/20"
              >

                <td className="p-3 whitespace-nowrap">
                  {new Date(event.time).toLocaleTimeString()}
                </td>

                <td className="p-3 capitalize">
                  {event.source}
                </td>

                <td className="p-3">
                  {event.server}
                </td>

                <td className="p-3">
                  {event.method}
                </td>

                <td className={`p-3 ${statusColor(event.status)}`}>
                  {event.status ?? '-'}
                </td>

                <td className="p-3">
                  {event.category}
                </td>

                <td className={`p-3 capitalize ${severityColor(event.severity)}`}>
                  {event.severity}
                </td>

                <td className="p-3 text-purple-400">
                  {event.simulated ? 'Simulated' : 'Live'}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>


      {/* Mobile and Tablet Event Cards */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 xl:hidden">

        {events.map(event => (

          <div
            key={event.id}
            className="rounded-lg
            border border-[#29253a]
            bg-[#191622] p-4
            min-w-0"
          >

            <div className="flex flex-wrap justify-between gap-2 mb-3">

              <h3 className="font-medium break-words">
                {event.category}
              </h3>

              <span
                className={`text-xs capitalize
                ${severityColor(event.severity)}`}
              >
                {event.severity}
              </span>

            </div>


            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">

              <div>

                <p className="text-gray-400">Source</p>

                <p className="capitalize mt-1">
                  {event.source}
                </p>

              </div>

              <div>

                <p className="text-gray-400">Status</p>

                <p className={`mt-1 ${statusColor(event.status)}`}>
                  {event.status ?? '-'}
                </p>

              </div>

              <div>

                <p className="text-gray-400">Method</p>

                <p className="mt-1">{event.method}</p>

              </div>

              <div>

                <p className="text-gray-400">Mode</p>

                <p className="text-purple-400 mt-1">
                  {event.simulated ? 'Simulated' : 'Live'}
                </p>

              </div>

              <div className="col-span-2">

                <p className="text-gray-400">Server</p>

                <p className="mt-1 break-words">
                  {event.server}
                </p>

              </div>

            </div>


            <div className="mt-4 pt-3 border-t border-[#29253a]">

              <p className="text-xs text-gray-400">

                Received: {new Date(event.time).toLocaleString()}

              </p>

            </div>

          </div>

        ))}

      </div>


      {/* Loading and Empty States */}

      {loading && (

        <p className="text-gray-400 py-5 text-sm">
          Loading server events...
        </p>

      )}

      {!loading && events.length === 0 && !error && (

        <p className="text-gray-400 py-5 text-sm">
          Waiting for new server events...
        </p>

      )}


      {/* Footer */}

      <div
        className="flex flex-col sm:flex-row
        justify-between gap-2 mt-4 pt-3
        border-t border-[#29253a]
        text-xs text-gray-400"
      >

        <span>
          Automatically refreshes every 3 seconds.
        </span>

        {lastUpdated && (

          <span>
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>

        )}

      </div>

    </section>

  );

}