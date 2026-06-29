// ==========================================
// Modal Component (User Form + Delete)
// ==========================================

const UserModal = (() => {
  // ---------- User Form Modal ----------
  const overlay = document.getElementById('userModal');
  const title = document.getElementById('userModalTitle');
  const saveBtn = document.getElementById('userModalSave');
  const cancelBtn = document.getElementById('userModalCancel');
  const closeBtn = document.getElementById('userModalClose');

  const fields = {
    id: document.getElementById('userId'),
    firstName: document.getElementById('userFirstName'),
    lastName: document.getElementById('userLastName'),
    email: document.getElementById('userEmail'),
    department: document.getElementById('userDepartment'),
    phone: document.getElementById('userPhone'),
    username: document.getElementById('userUsername'),
  };

  const errs = {
    firstName: document.getElementById('errFirstName'),
    lastName: document.getElementById('errLastName'),
    email: document.getElementById('errEmail'),
    department: document.getElementById('errDepartment'),
  };

  let _onSave = null;

  function clearErrors() {
    Object.values(errs).forEach((el) => el.classList.add('hidden'));
    Object.values(fields).forEach((el) => el?.classList?.remove('error'));
  }

  function showErrors(errors) {
    Object.entries(errors).forEach(([key, msg]) => {
      if (errs[key]) {
        errs[key].textContent = msg;
        errs[key].classList.remove('hidden');
      }
      if (fields[key]) fields[key].classList.add('error');
    });
  }

  function open(user = null, onSave) {
    _onSave = onSave;
    clearErrors();
    title.textContent = user ? 'Edit User' : 'Add User';
    saveBtn.textContent = user ? 'Save Changes' : 'Add User';

    fields.id.value = user?.id || '';
    fields.firstName.value = user?.name?.first || '';
    fields.lastName.value = user?.name?.last || '';
    fields.email.value = user?.email || '';
    fields.department.value = user?.company?.name || '';
    fields.phone.value = user?.phone || '';
    fields.username.value = user?.username || '';

    overlay.classList.remove('hidden');
    fields.firstName.focus();
  }

  function close() {
    overlay.classList.add('hidden');
    clearErrors();
  }

  function getFormData() {
    return {
      id: fields.id.value,
      firstName: fields.firstName.value,
      lastName: fields.lastName.value,
      email: fields.email.value,
      department: fields.department.value,
      phone: fields.phone.value,
      username: fields.username.value,
    };
  }

  async function handleSave() {
    clearErrors();
    const data = getFormData();
    const { valid, errors } = Validators.validateUserForm(data);

    if (!valid) { showErrors(errors); return; }

    saveBtn.disabled = true;
    saveBtn.textContent = data.id ? 'Saving…' : 'Adding…';
    try {
      await _onSave(data);
      close();
    } catch (e) {
      Toast.error(e.message || 'An error occurred. Please try again.');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = data.id ? 'Save Changes' : 'Add User';
    }
  }

  saveBtn.addEventListener('click', handleSave);
  cancelBtn.addEventListener('click', close);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) close();
  });

  return { open, close };
})();

// ---------- Delete Confirm Modal ----------
const DeleteModal = (() => {
  const overlay = document.getElementById('deleteModal');
  const nameEl = document.getElementById('deleteUserName');
  const confirmBtn = document.getElementById('deleteConfirm');
  const cancelBtn = document.getElementById('deleteCancel');
  const closeBtn = document.getElementById('deleteModalClose');

  let _onConfirm = null;

  function open(userName, onConfirm) {
    _onConfirm = onConfirm;
    nameEl.textContent = userName;
    overlay.classList.remove('hidden');
  }

  function close() { overlay.classList.add('hidden'); }

  async function handleConfirm() {
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Deleting…';
    try {
      await _onConfirm();
      close();
    } catch (e) {
      Toast.error(e.message || 'Failed to delete user. Try again.');
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = 'Delete User';
    }
  }

  confirmBtn.addEventListener('click', handleConfirm);
  cancelBtn.addEventListener('click', close);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  return { open, close };
})();
