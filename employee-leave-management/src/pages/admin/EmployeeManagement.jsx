
import { useMemo, useState } from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useApiQuery } from '../../hooks/useApiQuery';
import adminService from '../../services/adminService';
import { getInitials } from '../../utils/formatters';

export default function EmployeeManagement() {
  const {
    data: employees,
    setData: setEmployees,
    loading,
    error,
    setError,
    refetch: loadEmployees,
  } = useApiQuery(adminService.getAllEmployees, []);

  const [feedback, setFeedback] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [savingEmployee, setSavingEmployee] = useState(false);
  const [activationDetails, setActivationDetails] = useState(null);

  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    department: '',
    designation: '',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  const [selectedProfile, setSelectedProfile] = useState(null);
  const [balanceTarget, setBalanceTarget] = useState(null);

  const [balanceForm, setBalanceForm] = useState({
    casualLeaveBalance: 0,
    sickLeaveBalance: 0,
    earnedLeaveBalance: 0,
  });

  const [balanceErrors, setBalanceErrors] = useState({});
  const [savingBalance, setSavingBalance] = useState(false);

  const departments = useMemo(() => {
    const set = new Set();

    for (const emp of employees) {
      if (emp.department && emp.department !== '—') {
        set.add(emp.department);
      }
    }

    return Array.from(set).sort();
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return employees.filter((emp) => {
      const matchesDept =
        departmentFilter === 'ALL' ||
        emp.department === departmentFilter;

      const matchesSearch =
        !query ||
        (emp.name || '').toLowerCase().includes(query) ||
        (emp.email || '').toLowerCase().includes(query) ||
        String(emp.employeeId || '').toLowerCase().includes(query) ||
        (emp.designation || '').toLowerCase().includes(query);

      return matchesDept && matchesSearch;
    });
  }, [employees, searchQuery, departmentFilter]);

  // Add Employee
  const handleAddEmployee = async (e) => {
    e.preventDefault();

    setSavingEmployee(true);
    setError(null);
    setFeedback('');
    setActivationDetails(null);

    try {
      const response = await adminService.createEmployee(employeeForm);

      setFeedback(
        `Employee ${response.employeeId} created successfully.`
      );

      setActivationDetails(response);

      setEmployeeForm({
        name: '',
        email: '',
        department: '',
        designation: '',
      });

      setShowAddForm(false);

      await loadEmployees();
    } catch (err) {
      setError(err);
    } finally {
      setSavingEmployee(false);
    }
  };

  // Open Leave Balance Modal
  const openBalanceModal = (emp) => {
    setBalanceTarget(emp);

    setBalanceForm({
      casualLeaveBalance: emp.casualLeaveBalance,
      sickLeaveBalance: emp.sickLeaveBalance,
      earnedLeaveBalance: emp.earnedLeaveBalance,
    });

    setBalanceErrors({});
  };

  // Validate Leave Balances
  const validateBalances = () => {
    const errors = {};

    const fields = [
      ['casualLeaveBalance', 'Casual leave balance'],
      ['sickLeaveBalance', 'Sick leave balance'],
      ['earnedLeaveBalance', 'Earned leave balance'],
    ];

    for (const [key, label] of fields) {
      const raw = balanceForm[key];
      const num = Number(raw);

      if (raw === '' || raw === null || Number.isNaN(num)) {
        errors[key] = `${label} is required.`;
      } else if (num < 0 || num > 365) {
        errors[key] = `${label} must be between 0 and 365.`;
      }
    }

    setBalanceErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // Save Leave Balance
  const handleSaveBalance = async (e) => {
    e.preventDefault();

    if (!validateBalances()) return;

    const targetId = balanceTarget.id ?? balanceTarget.employeeId;

    setSavingBalance(true);
    setError(null);
    setFeedback('');

    try {
      const updated = await adminService.updateEmployeeLeaveBalance(
        targetId,
        balanceForm
      );

      setEmployees((prev) =>
        prev.map((emp) => {
          const sameId =
            (emp.id && emp.id === balanceTarget.id) ||
            emp.employeeId === balanceTarget.employeeId;

          return sameId ? { ...emp, ...updated } : emp;
        })
      );

      setFeedback(`Updated leave balances for ${balanceTarget.name}.`);
      setBalanceTarget(null);
    } catch (err) {
      setError(err);
    } finally {
      setSavingBalance(false);
    }
  };

  return (
    <DashboardLayout title="Employee Management">

      <ErrorAlert
        error={error}
        onRetry={loadEmployees}
        onDismiss={() => setError(null)}
      />

      {/* Success Message */}
      {feedback && (
        <div
          className="alert alert-success alert-dismissible fade show border shadow-sm"
          role="alert"
        >
          <i className="bi bi-check-circle-fill me-2" />
          {feedback}

          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setFeedback('')}
          />
        </div>
      )}

      {/* Employee Activation Token */}
      {activationDetails && (
        <div className="alert alert-info border shadow-sm">
          <h6 className="fw-bold">
            Employee Account Activation
          </h6>

          <p className="mb-2">
            Share this activation token with the employee.
            They can use it to create their password.
          </p>

          <div className="fw-semibold mb-2">
            Employee ID: {activationDetails.employeeId}
          </div>

          <div className="input-group">
            <input
              type="text"
              className="form-control"
              value={activationDetails.activationToken || ''}
              readOnly
            />

            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() =>
                navigator.clipboard.writeText(
                  activationDetails.activationToken || ''
                )
              }
              disabled={!activationDetails.activationToken}
            >
              Copy Token
            </button>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary mt-3"
            onClick={() => setActivationDetails(null)}
          >
            Close
          </button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="elms-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">

          <div className="col-md-7">
            <label
              htmlFor="emp-search"
              className="form-label small fw-semibold"
            >
              Search Employees
            </label>

            <div className="input-group">
              <span className="input-group-text bg-light">
                <i className="bi bi-search text-muted" />
              </span>

              <input
                id="emp-search"
                type="text"
                className="form-control"
                placeholder="Search by name, email, Employee ID, or designation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-5">
            <label
              htmlFor="emp-dept"
              className="form-label small fw-semibold"
            >
              Filter by Department
            </label>

            <select
              id="emp-dept"
              className="form-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="ALL">All Departments</option>

              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Employee Directory */}
      <div className="elms-card overflow-hidden">

        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom flex-wrap gap-2">

          <h2 className="h6 fw-bold mb-0">
            Employee Directory ({filteredEmployees.length})
          </h2>

          <div className="d-flex gap-2">

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              <i className="bi bi-person-plus me-1" />
              Add Employee
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={loadEmployees}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-1" />
              Refresh
            </button>

          </div>
        </div>

        {/* Add Employee Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddEmployee}
            className="p-4 border-bottom bg-light"
          >
            <h5 className="fw-bold mb-3">
              <i className="bi bi-person-plus me-2" />
              Add New Employee
            </h5>

            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">Employee Name</label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter employee name"
                  value={employeeForm.name}
                  onChange={(e) =>
                    setEmployeeForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  required
                  disabled={savingEmployee}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Email</label>

                <input
                  type="email"
                  className="form-control"
                  placeholder="employee@gmail.com"
                  value={employeeForm.email}
                  onChange={(e) =>
                    setEmployeeForm((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  required
                  disabled={savingEmployee}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Department</label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="IT"
                  value={employeeForm.department}
                  onChange={(e) =>
                    setEmployeeForm((prev) => ({
                      ...prev,
                      department: e.target.value,
                    }))
                  }
                  required
                  disabled={savingEmployee}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Designation</label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Software Developer"
                  value={employeeForm.designation}
                  onChange={(e) =>
                    setEmployeeForm((prev) => ({
                      ...prev,
                      designation: e.target.value,
                    }))
                  }
                  required
                  disabled={savingEmployee}
                />
              </div>

            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowAddForm(false)}
                disabled={savingEmployee}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingEmployee}
              >
                {savingEmployee ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-1"
                      aria-hidden="true"
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-1" />
                    Create Employee
                  </>
                )}
              </button>

            </div>
          </form>
        )}

        {/* Employee Table */}
        {loading ? (
          <LoadingSpinner message="Loading employees..." />
        ) : filteredEmployees.length === 0 ? (
          <div className="p-5 text-center text-muted">
            <i className="bi bi-people fs-2 d-block mb-2" />
            <div className="fw-semibold">No employees found</div>
            <p className="small mb-0">
              Try adjusting your search query or department filter.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table elms-table mb-0">

              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Casual</th>
                  <th>Sick</th>
                  <th>Earned</th>
                  <th>Total</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id ?? emp.employeeId}>

                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="elms-avatar">
                          {getInitials(emp.name)}
                        </div>

                        <div>
                          <div className="fw-semibold text-dark">
                            {emp.name}
                          </div>

                          <div className="small text-muted">
                            {emp.employeeId} · {emp.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td className="tabular-nums">{emp.casualLeaveBalance}</td>
                    <td className="tabular-nums">{emp.sickLeaveBalance}</td>
                    <td className="tabular-nums">{emp.earnedLeaveBalance}</td>

                    <td className="tabular-nums fw-bold text-primary">
                      {emp.totalLeaveBalance}
                    </td>

                    <td className="text-end" style={{ whiteSpace: 'nowrap' }}>
                      <div className="d-inline-flex gap-2">

                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => setSelectedProfile(emp)}
                        >
                          <i className="bi bi-person-vcard me-1" />
                          Profile
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => openBalanceModal(emp)}
                        >
                          <i className="bi bi-sliders me-1" />
                          Balances
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* Employee Profile Modal */}
      {selectedProfile && (
        <div
          className="elms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="emp-profile-modal-title"
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="elms-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-light">
              <h3 id="emp-profile-modal-title" className="h6 mb-0 fw-bold">
                Employee Profile
              </h3>

              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setSelectedProfile(null)}
              />
            </div>

            <div className="p-4">

              <div className="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
                <div className="elms-avatar elms-avatar-lg">
                  {getInitials(selectedProfile.name)}
                </div>

                <div>
                  <h4 className="h5 fw-bold text-dark mb-0">
                    {selectedProfile.name}
                  </h4>

                  <div className="small text-muted">
                    {selectedProfile.designation} · {selectedProfile.department}
                  </div>
                </div>
              </div>

              <div className="row g-3 small mb-4">

                <div className="col-6">
                  <div className="text-muted">Employee ID</div>
                  <div className="fw-semibold">
                    {selectedProfile.employeeId}
                  </div>
                </div>

                <div className="col-6">
                  <div className="text-muted">Email</div>
                  <div className="fw-semibold text-break">
                    {selectedProfile.email}
                  </div>
                </div>

                <div className="col-6">
                  <div className="text-muted">Department</div>
                  <div className="fw-semibold">
                    {selectedProfile.department}
                  </div>
                </div>

                <div className="col-6">
                  <div className="text-muted">Designation</div>
                  <div className="fw-semibold">
                    {selectedProfile.designation}
                  </div>
                </div>

              </div>

              <div className="row g-2 text-center small">

                <div className="col-3">
                  <div className="p-2 rounded bg-primary-subtle bg-opacity-25 border">
                    <div className="text-muted">Total</div>
                    <div className="fw-bold text-primary fs-6 tabular-nums">
                      {selectedProfile.totalLeaveBalance}
                    </div>
                  </div>
                </div>

                <div className="col-3">
                  <div className="p-2 rounded bg-light border">
                    <div className="text-muted">Casual</div>
                    <div className="fw-bold fs-6 tabular-nums">
                      {selectedProfile.casualLeaveBalance}
                    </div>
                  </div>
                </div>

                <div className="col-3">
                  <div className="p-2 rounded bg-light border">
                    <div className="text-muted">Sick</div>
                    <div className="fw-bold fs-6 tabular-nums">
                      {selectedProfile.sickLeaveBalance}
                    </div>
                  </div>
                </div>

                <div className="col-3">
                  <div className="p-2 rounded bg-light border">
                    <div className="text-muted">Earned</div>
                    <div className="fw-bold fs-6 tabular-nums">
                      {selectedProfile.earnedLeaveBalance}
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="px-4 py-3 border-top bg-light d-flex justify-content-end gap-2">

              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => {
                  const target = selectedProfile;
                  setSelectedProfile(null);
                  openBalanceModal(target);
                }}
              >
                Adjust Balances
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedProfile(null)}
              >
                Close
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Manage Leave Balance Modal */}
      {balanceTarget && (
        <div
          className="elms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="balance-modal-title"
          onClick={() => !savingBalance && setBalanceTarget(null)}
        >
          <div
            className="elms-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-light">
              <h3 id="balance-modal-title" className="h6 mb-0 fw-bold">
                Manage Leave Balances
              </h3>

              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => !savingBalance && setBalanceTarget(null)}
              />
            </div>

            <form onSubmit={handleSaveBalance} noValidate>

              <div className="p-4">

                <div className="mb-3 pb-3 border-bottom">
                  <div className="fw-bold text-dark">
                    {balanceTarget.name}
                  </div>

                  <div className="small text-muted">
                    {balanceTarget.employeeId} · {balanceTarget.department}
                  </div>
                </div>

                <div className="row g-3">

                  {[
                    ['casualLeaveBalance', 'bal-casual', 'Casual Leave'],
                    ['sickLeaveBalance', 'bal-sick', 'Sick Leave'],
                    ['earnedLeaveBalance', 'bal-earned', 'Earned Leave'],
                  ].map(([key, id, label]) => (
                    <div className="col-12 col-sm-4" key={key}>

                      <label
                        htmlFor={id}
                        className="form-label small fw-semibold"
                      >
                        {label}
                      </label>

                      <input
                        id={id}
                        type="number"
                        min="0"
                        max="365"
                        className={`form-control ${
                          balanceErrors[key] ? 'is-invalid' : ''
                        }`}
                        value={balanceForm[key]}
                        onChange={(e) =>
                          setBalanceForm((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        disabled={savingBalance}
                      />

                      {balanceErrors[key] && (
                        <div className="invalid-feedback">
                          {balanceErrors[key]}
                        </div>
                      )}

                    </div>
                  ))}

                </div>

                <div className="alert alert-light border mt-3 mb-0 small d-flex justify-content-between">
                  <span>Updated Total Balance:</span>

                  <strong className="tabular-nums">
                    {(Number(balanceForm.casualLeaveBalance) || 0) +
                      (Number(balanceForm.sickLeaveBalance) || 0) +
                      (Number(balanceForm.earnedLeaveBalance) || 0)} Days
                  </strong>
                </div>

              </div>

              <div className="px-4 py-3 border-top bg-light d-flex justify-content-end gap-2">

                <button
                  type="button"
                  className="btn btn-light border btn-sm"
                  onClick={() => setBalanceTarget(null)}
                  disabled={savingBalance}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={savingBalance}
                >
                  {savingBalance ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-1"
                        aria-hidden="true"
                      />
                      Saving...
                    </>
                  ) : (
                    'Save Leave Balances'
                  )}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}