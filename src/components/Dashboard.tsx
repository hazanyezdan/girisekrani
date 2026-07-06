import React, { useState } from 'react';
import type { User } from './LoginCard';

interface DashboardProps {
    user: User;
    onLogout: () => void;
    onProfileUpdate: (updatedUser: User) => void;
}

const AVATARS = ['👤', '🚀', '💻', '🎨', '🦊', '🐱', '🌟', '🍕'];

const THEMES = [
    { id: 'indigo', name: 'İndigo', color: '#6366f1' },
    { id: 'emerald', name: 'Zümrüt', color: '#10b981' },
    { id: 'ruby', name: 'Yakut', color: '#e11d48' },
    { id: 'violet', name: 'Menekşe', color: '#8b5cf6' }
];

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, onProfileUpdate }) => {
    // Mode toggles
    const [activeView, setActiveView] = useState<'profile' | 'changePassword' | 'editProfile'>('profile');

    // Password change form states
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [pwdLoading, setPwdLoading] = useState(false);
    const [pwdError, setPwdError] = useState<string | null>(null);
    const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);

    // Profile customization form states
    const [fullNameInput, setFullNameInput] = useState(user.fullName);
    const [selectedAvatar, setSelectedAvatar] = useState(user.avatar || '👤');
    const [selectedTheme, setSelectedTheme] = useState(user.themeColor || 'indigo');
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

    // Format creation date nicely
    const formatLocalDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('tr-TR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return dateString;
        }
    };

    const handleChangePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentPassword || !newPassword || !confirmNewPassword) {
            setPwdError('Lütfen tüm alanları doldurun.');
            return;
        }

        if (newPassword !== confirmNewPassword) {
            setPwdError('Girdiğiniz yeni şifreler eşleşmiyor.');
            return;
        }

        if (newPassword.length < 4) {
            setPwdError('Yeni şifre en az 4 karakter uzunluğunda olmalıdır.');
            return;
        }

        setPwdError(null);
        setPwdSuccess(null);
        setPwdLoading(true);

        try {
            const response = await fetch('/api/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: user.email,
                    currentPassword,
                    newPassword
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Şifre güncelleme başarısız.');
            }

            setPwdSuccess(data.message || 'Şifreniz başarıyla değiştirildi.');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');

            setTimeout(() => {
                setActiveView('profile');
                setPwdSuccess(null);
            }, 1800);

        } catch (err: any) {
            setPwdError(err.message || 'Şifre değiştirilirken sunucu hatası oluştu.');
        } finally {
            setPwdLoading(false);
        }
    };

    const handleProfileUpdateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!fullNameInput.trim()) {
            setProfileError('İsim alanı boş bırakılamaz.');
            return;
        }

        setProfileError(null);
        setProfileSuccess(null);
        setProfileLoading(true);

        try {
            // 1. Call API to update FullName in database
            const response = await fetch('/api/update-profile', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: user.email,
                    fullName: fullNameInput
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Profil ismi güncellenemedi.');
            }

            // 2. Trigger parent callback to save updated data in App state and localStorage
            const updatedUser: User = {
                ...user,
                fullName: data.fullName,
                avatar: selectedAvatar,
                themeColor: selectedTheme
            };

            onProfileUpdate(updatedUser);
            setProfileSuccess('Profil bilgileriniz başarıyla güncellendi.');

            setTimeout(() => {
                setActiveView('profile');
                setProfileSuccess(null);
            }, 1800);

        } catch (err: any) {
            setProfileError(err.message || 'Sunucu bağlantı hatası.');
        } finally {
            setProfileLoading(false);
        }
    };

    return (
        <div className="glass-card dashboard-card">
            {activeView === 'changePassword' ? (
                // VIEW: CHANGE PASSWORD
                <>
                    <div className="card-header" style={{ marginBottom: '1.5rem' }}>
                        <div className="card-logo" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #818cf8 100%)' }}>
                            <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
                            </svg>
                        </div>
                        <h1 className="welcome-msg" style={{ fontSize: '1.6rem' }}>Şifre Değiştir</h1>
                        <p className="card-subtitle">Mevcut şifrenizi doğrulayarak yeni şifrenizi belirleyin</p>
                    </div>

                    <form className="login-form" onSubmit={handleChangePasswordSubmit}>
                        {pwdError && (
                            <div className="feedback-banner error">
                                <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                                </svg>
                                {pwdError}
                            </div>
                        )}

                        {pwdSuccess && (
                            <div className="feedback-banner success">
                                <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                </svg>
                                {pwdSuccess}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="input-label" htmlFor="currentPassword">Mevcut Şifre</label>
                            <div className="input-container">
                                <input
                                    type="password"
                                    id="currentPassword"
                                    className="input-field"
                                    placeholder="Mevcut şifreniz"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                    disabled={pwdLoading || !!pwdSuccess}
                                />
                                <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                                </svg>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="input-label" htmlFor="newPassword">Yeni Şifre</label>
                            <div className="input-container">
                                <input
                                    type="password"
                                    id="newPassword"
                                    className="input-field"
                                    placeholder="Yeni şifreniz (En az 4 karakter)"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    disabled={pwdLoading || !!pwdSuccess}
                                />
                                <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
                                </svg>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="input-label" htmlFor="confirmNewPassword">Yeni Şifre Tekrar</label>
                            <div className="input-container">
                                <input
                                    type="password"
                                    id="confirmNewPassword"
                                    className="input-field"
                                    placeholder="Yeni şifrenizi onaylayın"
                                    value={confirmNewPassword}
                                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                                    required
                                    disabled={pwdLoading || !!pwdSuccess}
                                />
                                <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                </svg>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.5rem' }}>
                            <button
                                type="button"
                                className="logout-btn"
                                onClick={() => setActiveView('profile')}
                                style={{ flex: 1, margin: 0 }}
                                disabled={pwdLoading}
                            >
                                İptal
                            </button>
                            <button
                                type="submit"
                                className="submit-btn"
                                style={{ flex: 1 }}
                                disabled={pwdLoading || !!pwdSuccess}
                            >
                                {pwdLoading ? (
                                    <>
                                        <span className="spinner"></span>
                                        Güncelleniyor...
                                    </>
                                ) : (
                                    'Şifreyi Güncelle'
                                )}
                            </button>
                        </div>
                    </form>
                </>
            ) : activeView === 'editProfile' ? (
                // VIEW: EDIT PROFILE / CUSTOMIZATION
                <>
                    <div className="card-header" style={{ marginBottom: '1.5rem' }}>
                        <div className="card-logo" style={{ fontSize: '1.8rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            {selectedAvatar}
                        </div>
                        <h1 className="welcome-msg" style={{ fontSize: '1.6rem' }}>Profili Özelleştir</h1>
                        <p className="card-subtitle">Bilgilerinizi güncelleyin ve görünümünüzü kişiselleştirin</p>
                    </div>

                    <form className="login-form" onSubmit={handleProfileUpdateSubmit}>
                        {profileError && (
                            <div className="feedback-banner error">
                                <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                                </svg>
                                {profileError}
                            </div>
                        )}

                        {profileSuccess && (
                            <div className="feedback-banner success">
                                <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                </svg>
                                {profileSuccess}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="input-label" htmlFor="fullName">Ad Soyad (Veritabanı)</label>
                            <div className="input-container">
                                <input
                                    type="text"
                                    id="fullName"
                                    className="input-field"
                                    value={fullNameInput}
                                    onChange={(e) => setFullNameInput(e.target.value)}
                                    required
                                    disabled={profileLoading || !!profileSuccess}
                                />
                                <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                </svg>
                            </div>
                        </div>

                        {/* Avatar Picker */}
                        <div className="form-group">
                            <label className="input-label">Profil Emojisi</label>
                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                                {AVATARS.map(emoji => (
                                    <button
                                        key={emoji}
                                        type="button"
                                        onClick={() => setSelectedAvatar(emoji)}
                                        style={{
                                            fontSize: '1.5rem',
                                            padding: '0.4rem 0.6rem',
                                            border: '1px solid ' + (selectedAvatar === emoji ? 'var(--primary)' : 'var(--glass-border)'),
                                            background: selectedAvatar === emoji ? 'var(--primary-glow)' : 'rgba(255,255,255,0.02)',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            transition: 'var(--transition-fast)'
                                        }}
                                        disabled={profileLoading || !!profileSuccess}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Theme Picker */}
                        <div className="form-group">
                            <label className="input-label">Tema Rengi</label>
                            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.3rem', alignItems: 'center' }}>
                                {THEMES.map(theme => (
                                    <button
                                        key={theme.id}
                                        type="button"
                                        onClick={() => setSelectedTheme(theme.id)}
                                        style={{
                                            width: '30px',
                                            height: '30px',
                                            borderRadius: '50%',
                                            background: theme.color,
                                            border: '2px solid ' + (selectedTheme === theme.id ? '#ffffff' : 'transparent'),
                                            cursor: 'pointer',
                                            boxShadow: selectedTheme === theme.id ? '0 0 10px ' + theme.color : 'none',
                                            transition: 'var(--transition-fast)'
                                        }}
                                        title={theme.name}
                                        disabled={profileLoading || !!profileSuccess}
                                    />
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.8rem' }}>
                            <button
                                type="button"
                                className="logout-btn"
                                onClick={() => {
                                    setActiveView('profile');
                                    // Reset values
                                    setFullNameInput(user.fullName);
                                    setSelectedAvatar(user.avatar || '👤');
                                    setSelectedTheme(user.themeColor || 'indigo');
                                    setProfileError(null);
                                }}
                                style={{ flex: 1, margin: 0 }}
                                disabled={profileLoading}
                            >
                                İptal
                            </button>
                            <button
                                type="submit"
                                className="submit-btn"
                                style={{ flex: 1 }}
                                disabled={profileLoading || !!profileSuccess}
                            >
                                {profileLoading ? (
                                    <>
                                        <span className="spinner"></span>
                                        Kaydediliyor...
                                    </>
                                ) : (
                                    'Kaydet'
                                )}
                            </button>
                        </div>
                    </form>
                </>
            ) : (
                // VIEW: DEFAULT PROFILE DETAILS
                <>
                    <div className="card-header" style={{ marginBottom: '1.5rem' }}>
                        {/* Profile Avatar Icon */}
                        <div className="card-logo" style={{ fontSize: '1.8rem', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: 'var(--shadow-glow)' }}>
                            {user.avatar || '👤'}
                        </div>

                        <h1 className="welcome-msg">Hoş Geldiniz!</h1>
                        <p className="card-subtitle" style={{ fontSize: '0.95rem' }}>{user.fullName}</p>
                    </div>

                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                        SQL Server veritabanınız üzerinden giriş bilgileriniz başarıyla kontrol edildi ve oturum açıldı.
                    </p>

                    <div className="profile-section">
                        <div className="profile-row">
                            <span className="profile-label">Kullanıcı No (ID)</span>
                            <span className="profile-value">{user.id}</span>
                        </div>
                        <div className="profile-row">
                            <span className="profile-label">E-Posta Adresi</span>
                            <span className="profile-value">{user.email}</span>
                        </div>
                        <div className="profile-row">
                            <span className="profile-label">Ad Soyad</span>
                            <span className="profile-value">{user.fullName}</span>
                        </div>
                        <div className="profile-row">
                            <span className="profile-label">Kayıt Tarihi</span>
                            <span className="profile-value">{formatLocalDate(user.createdDate)}</span>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        <button
                            onClick={() => {
                                setActiveView('editProfile');
                                setFullNameInput(user.fullName);
                                setSelectedAvatar(user.avatar || '👤');
                                setSelectedTheme(user.themeColor || 'indigo');
                                setProfileError(null);
                            }}
                            className="submit-btn"
                            style={{ margin: 0 }}
                        >
                            <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.854 8.146a.5.5 0 0 1-.708 0l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L8.207 5H19.5a.5.5 0 0 1 0 1H8.207l2.647 2.646a.5.5 0 0 1 0 .708Zm-5.708 7.708a.5.5 0 0 1-.708 0l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L2.707 11H14.5a.5.5 0 0 1 0 1H2.707l2.647 2.646a.5.5 0 0 1 0 .708Zm12.708 3a.5.5 0 0 1-.708 0l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L14.207 17H25.5a.5.5 0 0 1 0 1H14.207l2.647 2.646a.5.5 0 0 1 0 .708Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                            </svg>
                            Profili Düzenle & Özelleştir
                        </button>

                        <div style={{ display: 'flex', gap: '0.6rem' }}>
                            <button
                                onClick={() => {
                                    setActiveView('changePassword');
                                    setPwdError(null);
                                }}
                                className="logout-btn"
                                style={{ flex: 1, margin: 0, border: '1px solid rgba(99, 102, 241, 0.2)', color: 'var(--text-secondary)' }}
                            >
                                <svg style={{ width: '18px', height: '18px', marginRight: '0.4rem' }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
                                </svg>
                                Şifre Değiştir
                            </button>

                            <button onClick={onLogout} className="logout-btn" style={{ flex: 1, margin: 0 }}>
                                <svg style={{ width: '18px', height: '18px', marginRight: '0.4rem' }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                                </svg>
                                Çıkış Yapmayınız
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
