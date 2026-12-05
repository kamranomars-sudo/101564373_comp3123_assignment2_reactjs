import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { deleteEmployee, errorMessage, getEmployees } from '../api/client';
import { Avatar, employeeName } from './EmployeePage';

const emptyFilters = { department: '', position: '' };

export default function Directory() {
  const location = useLocation();
  const [draft, setDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState({});
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const dialog = useRef(null);
  const searching = Object.keys(filters).length > 0;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    getEmployees(filters, controller.signal)
      .then(setEmployees)
      .catch(error => {
        if (!controller.signal.aborted) setLoadError(errorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [filters]);

  function applySearch(event) {
    event.preventDefault();
    setNotice('');
    setFilters(Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()])
      .filter(([, value]) => value)));
  }

  async function remove() {
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteEmployee(target._id);
      setEmployees(previous => previous.filter(employee => employee._id !== target._id));
      setNotice(`${employeeName(target)} was deleted.`);
      dialog.current?.close();
    } catch (error) {
      setDeleteError(errorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  return <>
    <div className="page-heading">
      <div><h1>Employees</h1><p>Manage employee records and profile pictures.</p></div>
      <Link className="primary button" to="/employees/add">+ Add employee</Link>
    </div>
    <section className="panel directory" aria-label="Employee directory">
      <form className="filters" onSubmit={applySearch}>
        {Object.keys(draft).map(field => <div key={field}>
          <label htmlFor={field}>{field === 'department' ? 'Department' : 'Position'}</label>
          <input id={field} value={draft[field]} maxLength={100}
            onChange={event => setDraft({ ...draft, [field]: event.target.value })} />
        </div>)}
        <button className="primary" type="submit">Search</button>
        <button className="secondary" type="button" onClick={() => {
          setDraft(emptyFilters);
          setFilters({});
          setNotice('');
        }}>Clear</button>
      </form>
      {notice && <p className="notice" role="status">{notice}</p>}
      <div className="results-heading">
        <h2>{searching ? 'Search results' : 'All employees'}</h2>
        {!loading && !loadError && <span role="status">{employees.length} {employees.length === 1 ? 'employee' : 'employees'}</span>}
      </div>
      {searching && <p className="filter-summary">{Object.entries(filters).map(([field, value]) => `${field}: ${value}`).join(' · ')}</p>}
      {loading ? <p className="empty" role="status">Loading employees…</p> : loadError
        ? <div className="empty"><p className="error" role="alert">{loadError}</p><button className="secondary" onClick={() => setFilters({ ...filters })}>Retry</button></div>
        : employees.length === 0 ? <p className="empty">{searching ? 'No employees match your search.' : 'No employees yet. Add an employee to get started.'}</p>
        : <div className="table-scroll" tabIndex={0} role="region" aria-label="Employee records"><table role="table">
          <thead><tr role="row"><th role="columnheader" scope="col">Employee</th><th role="columnheader" scope="col">Position</th><th role="columnheader" scope="col">Department</th><th role="columnheader" scope="col">Actions</th></tr></thead>
          <tbody>{employees.map(employee => <tr role="row" key={employee._id}>
            <th role="rowheader" scope="row"><div className="identity"><Avatar employee={employee} /><span>{employeeName(employee)}<small>{employee.email}</small></span></div></th>
            <td role="cell" className="employee-position">{employee.position}</td><td role="cell" className="employee-department">{employee.department}</td>
            <td role="cell" className="employee-actions"><div className="actions">
              <Link to={`/employees/${employee._id}`} aria-label={`View ${employeeName(employee)}`}>View</Link>
              <Link to={`/employees/${employee._id}/edit`} aria-label={`Edit ${employeeName(employee)}`}>Edit</Link>
              <button className="text-danger" aria-label={`Delete ${employeeName(employee)}`} onClick={() => {
                setTarget(employee);
                setDeleteError('');
                dialog.current.showModal();
              }}>Delete</button>
            </div></td>
          </tr>)}</tbody>
        </table></div>}
    </section>
    <dialog ref={dialog} aria-labelledby="delete-heading" onCancel={event => {
      if (deleting) event.preventDefault();
    }}>
      <h2 id="delete-heading">Delete employee?</h2>
      <p>This will remove the employee record for <strong>{target && employeeName(target)}</strong>.</p>
      {deleteError && <p className="error" role="alert">{deleteError}</p>}
      <div className="actions">
        <button className="secondary" disabled={deleting} onClick={() => dialog.current.close()}>Cancel</button>
        <button className="danger" disabled={deleting} onClick={remove}>{deleting ? 'Deleting…' : 'Delete employee'}</button>
      </div>
    </dialog>
  </>;
}
