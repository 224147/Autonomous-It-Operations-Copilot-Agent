
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';

import PageHeader from '../../../components/common/PageHeader';

type InvestigationRow = {
  id: string;
  title: string;
  service: string;
  created: string;
  status: 'In progress' | 'Resolved' | 'Failed';
};

const investigationRows: InvestigationRow[] = [
  {
    id: 'INV-2026-1042',
    title: 'Payment service running slowly',
    service: 'Payment Service',
    created: 'Today, 10:24 AM',
    status: 'In progress',
  },
  {
    id: 'INV-2026-1041',
    title: 'High CPU usage on application host',
    service: 'Web API',
    created: 'Today, 09:10 AM',
    status: 'Resolved',
  },
  {
    id: 'INV-2026-1039',
    title: 'Unexpected database errors',
    service: 'Customer DB',
    created: 'Yesterday, 04:35 PM',
    status: 'Resolved',
  },
  {
    id: 'INV-2026-1036',
    title: 'Service not responding',
    service: 'Notification Service',
    created: 'Nov 27, 2026',
    status: 'Failed',
  },
];

const statistics = [
  { label: 'Total investigations', value: '24' },
  { label: 'In progress', value: '03' },
  { label: 'Resolved', value: '18' },
  { label: 'Needs review', value: '03' },
];

function InvestigationsList() {
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const filteredRows = investigationRows.filter((row) => {
    const matchesFilter =
      filter === 'All' || row.status === filter;

    const searchText =
      `${row.id} ${row.title} ${row.service}`.toLowerCase();

    const matchesSearch = searchText.includes(
      query.toLowerCase()
    );

    return matchesFilter && matchesSearch;
  });

  return (
    <>
      <PageHeader
        title="Investigations"
        desc="View and manage your past and ongoing investigations."
      />

      <div className="stats">
        {statistics.map((item) => (
          <div className="panel" key={item.label}>
            <small>{item.label}</small>
            <b>{item.value}</b>
          </div>
        ))}
      </div>

      <section className="panel pad">
        <div className="toolbar">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, service or ID..."
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            {['All', 'In progress', 'Resolved', 'Failed'].map(
              (status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              )
            )}
          </select>

          <button
            className="primary"
            onClick={() => navigate('/new')}
          >
            <PlusCircle />
            New investigation
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Investigation</th>
              <th>Service</th>
              <th>Created</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredRows.map((row) => (
              <tr
                key={row.id}
                onClick={() =>
                  navigate(`/investigations/${row.id}`)
                }
              >
                <td>
                  <b>{row.title}</b>
                  <small>{row.id}</small>
                </td>

                <td>{row.service}</td>

                <td>{row.created}</td>

                <td>
                  <span
                    className={
                      `pill ${row.status
                        .toLowerCase()
                        .replace(' ', '-')}`
                    }
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}

            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={4}>
                  No matching investigations found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}

export default InvestigationsList;
