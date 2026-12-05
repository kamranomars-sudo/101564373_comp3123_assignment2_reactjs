import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { errorMessage, getEmployee, saveEmployee } from '../api/client';

const fields = [
  ['first_name', 'First name', 'text'],
  ['last_name', 'Last name', 'text'],
  ['email', 'Email', 'email'],
  ['position', 'Position', 'text'],
  ['department', 'Department', 'text'],
  ['salary', 'Salary (CAD)', 'number'],
  ['date_of_joining', 'Date of joining', 'date']
];
const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });
const date = new Intl.DateTimeFormat('en-CA', { dateStyle: 'long', timeZone: 'UTC' });
export const employeeName = employee => `${employee.first_name} ${employee.last_name}`;

export function Avatar({ employee, preview, large }) {
  const source = preview || employee.profile_picture;
  const [broken, setBroken] = useState(null);
  return <span className={large ? 'avatar avatar-large' : 'avatar'}>
    {source && broken !== source
      ? <img src={source} alt={large ? 'Employee profile picture' : ''} onError={() => setBroken(source)} />
      : <span aria-hidden="true">{(employee.first_name?.[0] || '') + (employee.last_name?.[0] || '') || '—'}</span>}
  </span>;
}

export default function EmployeePage({ mode }) {
  const { id } = useParams();
  return <EmployeeScreen key={`${mode}:${id}`} mode={mode} id={id} />;
}

function EmployeeScreen({ mode, id }) {
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const heading = { add: 'Add employee', view: 'Employee details', edit: 'Edit employee' }[mode];

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    getEmployee(id, controller.signal).then(setEmployee).catch(failure => {
      if (!controller.signal.aborted) setError(errorMessage(failure));
    });
    return () => controller.abort();
  }, [id, retry]);

  return <>
    <Link className="back-link" to="/employees">← Employees</Link>
    <div className="page-heading"><h1>{heading}</h1></div>
    <section className="panel employee-panel">
      {error ? <><p className="error" role="alert">{error}</p><button className="secondary" onClick={() => {
        setError('');
        setRetry(value => value + 1);
      }}>Retry</button></> : id && !employee ? <p role="status">Loading employee…</p>
        : mode === 'view' ? <EmployeeDetails employee={employee} />
        : <EmployeeForm employee={employee} />}
    </section>
  </>;
}

function EmployeeDetails({ employee }) {
  return <>
    <div className="profile-heading">
      <Avatar employee={employee} large />
      <div><h2>{employeeName(employee)}</h2><p>{employee.position} · {employee.department}</p></div>
      <Link className="primary button" to={`/employees/${employee._id}/edit`}>Edit employee</Link>
    </div>
    <dl className="details">
      {fields.slice(2).map(([key, label]) => <div key={key}>
        <dt>{label}</dt><dd>{key === 'salary' ? money.format(employee[key])
          : key === 'date_of_joining' ? date.format(new Date(employee[key])) : employee[key]}</dd>
      </div>)}
    </dl>
  </>;
}

function EmployeeForm({ employee }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(([key]) => [
    key, key === 'date_of_joining' ? employee?.[key]?.slice(0, 10) ?? '' : employee?.[key] ?? ''
  ])));
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [fileError, setFileError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function chooseFile(event) {
    const selected = event.target.files[0];
    setFile(null);
    setPreview('');
    setFileError('');
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setFileError('Choose a JPEG, PNG or WebP image.');
      event.target.value = '';
    } else if (selected.size > 2 * 1024 * 1024) {
      setFileError('Choose an image 2 MB or smaller.');
      event.target.value = '';
    } else {
      setFile(selected);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (fileError) return;
    const body = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, String(value).trim()]));
    if (Object.values(body).some(value => !value)) {
      setError('Complete each employee field.');
      return;
    }
    body.salary = Number(body.salary);
    if (!Number.isFinite(body.salary) || body.salary <= 0 || body.salary > 1000000000) {
      setError('Enter a salary greater than zero and no more than 1,000,000,000.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveEmployee(employee?._id, body, file);
      navigate('/employees', { replace: true, state: { notice: employee ? 'Employee updated.' : 'Employee added.' } });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={submit}>
    {error && <p className="error" role="alert">{error}</p>}
    <fieldset disabled={saving}>
      <div className="photo-picker">
        <Avatar employee={{ ...employee, ...values }} preview={preview} large />
        <div><label htmlFor="picture">Profile picture (optional)</label>
          <input id="picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} aria-describedby="picture-help" />
          <small id="picture-help">JPEG, PNG or WebP · Up to 2 MB</small>
          {fileError && <div className="error" role="alert">{fileError} <button type="button" className="secondary" onClick={() => setFileError('')}>Dismiss</button></div>}
        </div>
      </div>
      <div className="form-grid">
        {fields.map(([key, label, type]) => <div key={key}>
          <label htmlFor={key}>{label}</label>
          <input id={key} type={type} required
            maxLength={type === 'email' ? 254 : type === 'text' ? 100 : undefined}
            min={type === 'number' ? '0' : type === 'date' ? '0001-01-01' : undefined}
            max={type === 'number' ? '1000000000' : type === 'date' ? '9999-12-31' : undefined}
            step={type === 'number' ? 'any' : undefined}
            value={values[key]} onChange={event => setValues({ ...values, [key]: event.target.value })} />
        </div>)}
      </div>
      <div className="actions form-actions">
        <button className="primary" type="submit" disabled={Boolean(fileError)}>{saving ? 'Saving…' : 'Save employee'}</button>
        {!saving && <Link className="secondary button" to="/employees">Cancel</Link>}
      </div>
    </fieldset>
  </form>;
}
