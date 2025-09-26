import React, { useEffect, useState, useMemo } from 'react';
import classNames from 'classnames/bind';
import styles from './Users.module.scss';
import DefaultAvt from '~/assets/images/defaultAvt.png';

const cx = classNames.bind(styles);

function Accounts() {
    // local-only UI state
    const [users, setUsers] = useState([]);
    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const perPage = 6;

    // modal states (local edits only)
    const [editUser, setEditUser] = useState(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [confirmEnable, setConfirmEnable] = useState(null);

    const loadUserData = () => {
        var fetchUsers = async () => {
            var userDatas = await fetch('https://localhost:7069/api/Auth/allUser', {
                method: 'GET',
                headers: {
                    Accept: '*/*',
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            }).then((res) => res.json());
            if (Array.isArray(userDatas)) {
                setUsers(userDatas);
                console.log(userDatas);
            }
        };
        fetchUsers();
    };

    const updateUser = async () => {
        console.log(editUser.id);

        var fetchUpdateUser = async () => {
            await fetch('https://localhost:7069/api/Auth/update', {
                method: 'PUT',
                headers: {
                    Accept: '*/*',
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    accountId: editUser.id,
                    fullName: editUser.fullname,
                    email: editUser.email,
                    role: editUser.role,
                }),
            }).then((res) => res.json());
        };
        await fetchUpdateUser();
        await loadUserData();
    };

    useEffect(() => {
        loadUserData();
    }, []);

    const filtered = useMemo(() => {
        return users
            .filter((u) => {
                if (roleFilter !== 'all' && (u.role || '').toLowerCase() !== roleFilter) return false;
                if (statusFilter !== 'all' && (u.status || '').toLowerCase() !== statusFilter) return false;
                if (!debouncedQuery) return true;
                const q = debouncedQuery.toLowerCase();
                return (
                    (u.fullname || '').toLowerCase().includes(q) ||
                    (u.username || '').toLowerCase().includes(q) ||
                    (u.email || '').toLowerCase().includes(q)
                );
            })
            .sort((a, b) => (a.fullname || '').localeCompare(b.fullname || ''));
    }, [users, roleFilter, statusFilter, debouncedQuery]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

    const openEdit = (user) => {
        setEditUser({ ...user });
        setIsEditOpen(true);
    };
    const closeEdit = () => {
        setEditUser(null);
        setIsEditOpen(false);
    };
    const saveEdit = () => {
        if (!editUser) return;
        updateUser();
        closeEdit();
    };

    const deleteApi = async (id) => {
        await fetch(`https://localhost:7069/api/Auth/disable/${id}`, {
            method: 'PUT',
            headers: {
                Accept: '*/*',
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        }).then((res) => res.json());
    };
    const confirmDeleteUser = async (id) => {
        setConfirmDelete(null);
        await deleteApi(id);
        await loadUserData();
    };

    const EnableApi = async (id) => {
        await fetch(`https://localhost:7069/api/Auth/enable/${id}`, {
            method: 'PUT',
            headers: {
                Accept: '*/*',
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        }).then((res) => res.json());
    };
    const confirmEnableUser = async (id) => {
        setConfirmEnable(null);
        await EnableApi(id);
        await loadUserData();
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedQuery(query);
        }, 1000);

        return () => {
            clearTimeout(handler);
        };
    }, [query]);
    return (
        <div className={cx('page')}>
            <header className={cx('header')}>
                <h1 className={cx('title')}>Account Manager</h1>
                <div className={cx('controls')}>
                    <input
                        placeholder="Search by name, username or email..."
                        className={cx('search')}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={cx('select')}>
                        <option value="all">All roles</option>
                        <option value="1">Student</option>
                        <option value="2">Tutor</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className={cx('select')}
                    >
                        <option value="all">All status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    <button className={cx('refreshBtn')} onClick={() => loadUserData()} title="Reset sample data">
                        Reset
                    </button>
                </div>
            </header>
            <main className={cx('main')}>
                <div className={cx('grid')}>
                    {pageItems.map((u) => (
                        <article key={u.id} className={cx('card')}>
                            <div className={cx('cardLeft')}>
                                <img src={u.avatarUrl || DefaultAvt} alt={u.fullname} className={cx('avatar')} />
                            </div>
                            <div className={cx('cardBody')}>
                                <div className={cx('nameRow')}>
                                    <div>
                                        <div className={cx('fullname')}>{u.fullname || u.username}</div>
                                        <div className={cx('email')}>{u.email}</div>
                                    </div>

                                    <div className={cx('roleBadge')}>{(u.role || '').toUpperCase()}</div>
                                </div>

                                <div className={cx('metaRow')}>
                                    <div>Joined: {new Date(u.createdAt || Date.now()).toLocaleDateString()}</div>
                                    <div>
                                        Status:{' '}
                                        <span className={cx('status', u.isActive ? 'active' : 'inactive')}>
                                            {u.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>

                                <div className={cx('actions')}>
                                    <button className={cx('btn', 'edit')} onClick={() => openEdit(u)}>
                                        Edit
                                    </button>
                                    {u.isActive ? (
                                        <button className={cx('btn', 'danger')} onClick={() => setConfirmDelete(u.id)}>
                                            Delete
                                        </button>
                                    ) : (
                                        <button className={cx('btn', 'enable')} onClick={() => setConfirmEnable(u.id)}>
                                            Enable
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}

                    {pageItems.length === 0 && <div className={cx('empty')}>No accounts found</div>}
                </div>
                <div className={cx('pagination')}>
                    <button
                        disabled={page === 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className={cx('pageBtn')}
                    >
                        Prev
                    </button>
                    <div className={cx('pageInfo')}>
                        Page {page} / {totalPages}
                    </div>
                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className={cx('pageBtn')}
                    >
                        Next
                    </button>
                </div>
            </main>

            {/* Edit modal (local-only) */}
            {isEditOpen && editUser && (
                <div className={cx('modalOverlay')}>
                    <div className={cx('modal')}>
                        <h3>Edit Account </h3>
                        <div className={cx('formRow')}>
                            <label>Full name</label>
                            <input
                                value={editUser.fullname || ''}
                                onChange={(e) => setEditUser((s) => ({ ...s, fullname: e.target.value }))}
                            />
                        </div>
                        <div className={cx('formRow')}>
                            <label>Email</label>
                            <input
                                value={editUser.email || ''}
                                onChange={(e) => setEditUser((s) => ({ ...s, email: e.target.value }))}
                            />
                        </div>
                        <div className={cx('formRow')}>
                            <label>Role</label>
                            <select
                                value={editUser.role || ''}
                                onChange={(e) => setEditUser((s) => ({ ...s, role: e.target.value }))}
                            >
                                <option value="Student">Student</option>
                                <option value="Tutor">Tutor</option>
                            </select>
                        </div>

                        <div className={cx('modalActions')}>
                            <button className={cx('btn')} onClick={closeEdit}>
                                Cancel
                            </button>
                            <button className={cx('btn', 'primary')} onClick={saveEdit}>
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete confirm (local-only) */}
            {confirmDelete && (
                <div className={cx('modalOverlay')}>
                    <div className={cx('confirmBox')}>
                        <p>Are you sure you want to delete this account?</p>
                        <div className={cx('modalActions')}>
                            <button className={cx('btn')} onClick={() => setConfirmDelete(null)}>
                                Cancel
                            </button>
                            <button className={cx('btn', 'danger')} onClick={() => confirmDeleteUser(confirmDelete)}>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {confirmEnable && (
                <div className={cx('modalOverlay')}>
                    <div className={cx('confirmBox')}>
                        <p>Are you sure you want to Enable this account?</p>
                        <div className={cx('modalActions')}>
                            <button className={cx('btn')} onClick={() => setConfirmDelete(null)}>
                                Cancel
                            </button>
                            <button className={cx('btn', 'enable')} onClick={() => confirmEnableUser(confirmEnable)}>
                                Enable
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Accounts;
