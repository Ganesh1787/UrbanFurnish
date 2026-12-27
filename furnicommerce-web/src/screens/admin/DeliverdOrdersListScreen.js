import React, { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft, faArrowRight, faCheck, faChevronDown, faSearch,
} from '@fortawesome/free-solid-svg-icons';
import Navigation from '../../components/Navigation';
import ApiCustomerService from '../../services/customer/ApiCustomerService';
import './DeliveredOrdersListScreen.css';

const amountFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatDate(value) {
  const date = value && new Date(value);
  return date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : '—';
}

export default function DeliveredOrdersListScreen() {
  const history = useHistory();
  const [orders, setOrders] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [request, setRequest] = useState(0);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    let active = true;
    ApiCustomerService.fetchOrdersListAdmin()
      .then(({ data }) => {
        if (!Array.isArray(data.result)) throw new Error('Invalid orders response');
        if (active) {
          setOrders(data.result.filter(order => order.orderDeliveryStatus === 'DELIVERED'));
          setLoadState('ready');
        }
      })
      .catch(() => {
        if (active) setLoadState('error');
      });
    return () => { active = false; };
  }, [request]);

  const search = query.trim().replace(/^#/, '');
  const rows = orders
    .filter(order => String(order.id).includes(search))
    .sort((a, b) => {
      const byDate = (a.deliveryDate || '').localeCompare(b.deliveryDate || '');
      return sort === 'newest' ? -byDate || b.id - a.id : byDate || a.id - b.id;
    });
  const total = orders.reduce((sum, order) => sum + Number(order.totalPrice), 0);
  const ready = loadState === 'ready';

  function openOrder(id) {
    window.localStorage.setItem('orderIdForDetails', id);
    history.push('/adminorderdetailsdelivered');
  }

  function retry() {
    setLoadState('loading');
    setRequest(value => value + 1);
  }

  return (
    <>
      <Navigation />
      <main className="delivered-orders">
        <nav className="delivered-orders__shortcuts" aria-label="Order navigation">
          <Link className="delivered-orders__back" to="/adminhome">
            <FontAwesomeIcon icon={faArrowLeft} /> Admin dashboard
          </Link>
          <Link className="delivered-orders__shortcut" to="/pendingorderforadmin">
            Pending orders <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </nav>

        <header className="delivered-orders__hero">
          <div className="delivered-orders__heading">
            <h1>Delivered orders</h1>
          </div>
          <dl className="delivered-orders__metrics" aria-label="Delivery totals">
            <div className="delivered-orders__metric">
              <dt>Completed deliveries</dt>
              <dd>{ready ? orders.length : '—'}</dd>
            </div>
            <div className="delivered-orders__metric">
              <dt>Delivered order value</dt>
              <dd>{ready ? amountFormat.format(total) : '—'}</dd>
            </div>
          </dl>
        </header>

        <section className="delivered-orders__panel" aria-labelledby="delivered-history-title" aria-busy={loadState === 'loading'}>
          <div className="delivered-orders__toolbar">
            <div>
              <h2 id="delivered-history-title">Order history</h2>
              {ready && (
                <p className="delivered-orders__count" aria-live="polite">
                  {rows.length === orders.length
                    ? `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`
                    : `${rows.length} of ${orders.length} orders`}
                </p>
              )}
            </div>
            <div className="delivered-orders__controls">
              <label className="delivered-orders__search">
                <FontAwesomeIcon icon={faSearch} />
                <input type="search" aria-label="Search order ID" placeholder="Search order ID"
                  value={query} onChange={event => setQuery(event.target.value)} disabled={!orders.length} />
              </label>
              <label className="delivered-orders__sort">
                <select aria-label="Sort by delivery date" value={sort}
                  onChange={event => setSort(event.target.value)} disabled={!orders.length}>
                  <option value="newest">Newest delivery</option>
                  <option value="oldest">Oldest delivery</option>
                </select>
                <FontAwesomeIcon icon={faChevronDown} />
              </label>
            </div>
          </div>

          {rows.length > 0 ? (
            <table className="delivered-orders__table" role="table" aria-labelledby="delivered-history-title">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Order ID</th>
                  <th scope="col" role="columnheader">Amount</th>
                  <th scope="col" role="columnheader">Order date</th>
                  <th scope="col" role="columnheader" aria-sort={sort === 'newest' ? 'descending' : 'ascending'}>Delivery date</th>
                  <th scope="col" role="columnheader">Status</th>
                  <th scope="col" role="columnheader"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {rows.map(order => (
                  <tr key={order.id} role="row">
                    <th scope="row" role="rowheader" className="delivered-orders__id">#{order.id}</th>
                    <td role="cell" className="delivered-orders__amount">
                      <span className="delivered-orders__mobile-label" aria-hidden="true">Amount</span>
                      {amountFormat.format(order.totalPrice)}
                    </td>
                    <td role="cell" className="delivered-orders__date delivered-orders__order-date">
                      <span className="delivered-orders__mobile-label" aria-hidden="true">Order date</span>
                      {formatDate(order.orderDate)}
                    </td>
                    <td role="cell" className="delivered-orders__date delivered-orders__delivery-date">
                      <span className="delivered-orders__mobile-label" aria-hidden="true">Delivery date</span>
                      {formatDate(order.deliveryDate)}
                    </td>
                    <td role="cell" className="delivered-orders__status-cell">
                      <span className="delivered-orders__status"><FontAwesomeIcon icon={faCheck} /> Delivered</span>
                    </td>
                    <td role="cell" className="delivered-orders__action">
                      <button type="button" aria-label={`View details for order #${order.id}`} onClick={() => openOrder(order.id)}>
                        Details <FontAwesomeIcon icon={faArrowRight} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="delivered-orders__empty">
              {loadState === 'loading' && <p role="status">Loading delivered orders…</p>}
              {loadState === 'error' && (
                <>
                  <p role="alert">Could not load delivered orders.</p>
                  <button type="button" onClick={retry}>Try again</button>
                </>
              )}
              {ready && (
                <>
                  <p role="status">{orders.length ? 'No orders match that ID.' : 'No delivered orders yet.'}</p>
                  {orders.length > 0 && <button type="button" onClick={() => setQuery('')}>Clear search</button>}
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
