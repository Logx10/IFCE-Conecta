// @ts-nocheck
import { useState, useRef } from 'react'
import { usePage, router } from '@inertiajs/react'
import Navbar from '../components/Navbar'
import { apiFetch } from '../hooks/useApi'

// ── Avatar Preview ────────────────────────────────────────────────────────────
function AvatarPreview({ name, avatar, size = 96 }) {
    const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??'
    const colors   = ['#3b5998','#8b5cf6','#059669','#dc2626','#d97706','#0ea5e9','#ec4899']
    const color    = colors[name?.charCodeAt(0) % colors.length] || '#3b5998'
    if (avatar) return (
        <img src={avatar} alt={name}
            style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
            onError={e => { e.target.style.display = 'none' }}
        />
    )
    return (
        <div style={{
            width: size, height: size, borderRadius: '50%', background: color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: size * 0.33,
            fontFamily: 'Georgia, serif', border: '4px solid #fff',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)', flexShrink: 0,
        }}>{initials}</div>
    )
}

// ── Toast de feedback ─────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
    if (!message) return null
    const colors = {
        success: { bg: '#d1fae5', border: '#6ee7b7', text: '#065f46', icon: '✅' },
        error:   { bg: '#fee2e2', border: '#fca5a5', text: '#991b1b', icon: '❌' },
    }
    const c = colors[type] || colors.success
    return (
        <div style={{
            position: 'fixed', top: 70, right: 20, zIndex: 500,
            background: c.bg, border: `1px solid ${c.border}`,
            borderRadius: 10, padding: '12px 18px',
            display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            animation: 'slideInRight .2s ease',
            maxWidth: 320,
        }}>
            <span style={{ fontSize: 18 }}>{c.icon}</span>
            <span style={{ fontSize: 14, color: c.text, fontWeight: 500, flex: 1 }}>{message}</span>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: c.text, fontSize: 18, padding: 0, lineHeight: 1 }}>×</button>
            <style>{`@keyframes slideInRight { from { opacity:0; transform:translateX(20px) } to { opacity:1; transform:translateX(0) } }`}</style>
        </div>
    )
}

// ── Seção: Foto de perfil ─────────────────────────────────────────────────────
function AvatarSection({ user, onToast, onAvatarChange }) {
    const [avatarUrl, setAvatarUrl] = useState(user.avatar || '')
    const [preview,   setPreview]   = useState(user.avatar || '')
    const [loading,   setLoading]   = useState(false)
    const [error,     setError]     = useState('')

    function handleUrlChange(e) {
        const url = e.target.value
        setAvatarUrl(url)
        setPreview(url)
        setError('')
    }

    async function handleSave() {
        setLoading(true)
        setError('')
        try {
            const data = await apiFetch(`/perfil/${user.username}/avatar`, 'PUT', { avatar: avatarUrl || null })
            onAvatarChange(data.avatar)
            onToast(data.message, 'success')
        } catch (err) {
            setError(err.message || 'Erro ao salvar foto')
        } finally {
            setLoading(false)
        }
    }

    function handleRemove() {
        setAvatarUrl('')
        setPreview('')
    }

    return (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #dddfe2', overflow: 'hidden', marginBottom: 16, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f2f5' }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>
                    📷 Foto de perfil
                </h2>
            </div>
            <div style={{ padding: 20 }}>
                {/* Preview + controles */}
                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                        <AvatarPreview name={user.name} avatar={preview || undefined} size={96} />
                        {preview && (
                            <button onClick={handleRemove} title="Remover foto" style={{
                                position: 'absolute', top: -4, right: -4,
                                background: '#dc2626', border: 'none', borderRadius: '50%',
                                width: 24, height: 24, color: '#fff', fontSize: 14,
                                cursor: 'pointer', display: 'flex', alignItems: 'center',
                                justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                            }}>×</button>
                        )}
                    </div>

                    <div style={{ flex: 1, minWidth: 200 }}>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1c1e21', marginBottom: 6 }}>
                            URL da imagem
                        </label>
                        <input
                            type="url"
                            value={avatarUrl}
                            placeholder="https://exemplo.com/sua-foto.jpg"
                            onChange={handleUrlChange}
                            style={{
                                width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14,
                                border: `1.5px solid ${error ? '#dc2626' : '#dddfe2'}`,
                                outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                                transition: 'border-color .15s', color: '#1c1e21', background: '#fff',
                            }}
                            onFocus={e => e.target.style.borderColor = '#3b5998'}
                            onBlur={e => e.target.style.borderColor = error ? '#dc2626' : '#dddfe2'}
                        />
                        {error && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{error}</p>}
                        <p style={{ fontSize: 12, color: '#65676b', margin: '6px 0 0', lineHeight: 1.5 }}>
                            Cole a URL de uma imagem pública. Use serviços como{' '}
                            <a href="https://imgur.com" target="_blank" rel="noreferrer" style={{ color: '#3b5998' }}>Imgur</a>
                            {' '}ou{' '}
                            <a href="https://postimages.org" target="_blank" rel="noreferrer" style={{ color: '#3b5998' }}>PostImages</a>.
                        </p>
                    </div>
                </div>

                <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={handleSave} disabled={loading} style={{
                        padding: '9px 22px', borderRadius: 8, border: 'none',
                        background: loading ? '#93acd8' : '#3b5998',
                        color: '#fff', fontWeight: 700, fontSize: 14,
                        cursor: loading ? 'not-allowed' : 'pointer', transition: 'background .15s',
                    }}>
                        {loading ? 'Salvando...' : '💾 Salvar foto'}
                    </button>
                </div>
            </div>
        </div>
    )
}

// ── Seção: Dados pessoais ─────────────────────────────────────────────────────
function PersonalSection({ user, onToast, onUserChange }) {
    const [name,    setName]    = useState(user.name  || '')
    const [bio,     setBio]     = useState(user.bio   || '')
    const [loading, setLoading] = useState(false)
    const [errors,  setErrors]  = useState({})

    async function handleSave(e) {
        e.preventDefault()
        const errs = {}
        if (!name.trim())      errs.name = 'O nome é obrigatório'
        if (name.length > 100) errs.name = 'Máximo 100 caracteres'
        if (bio.length > 300)  errs.bio  = 'Máximo 300 caracteres'
        if (Object.keys(errs).length > 0) { setErrors(errs); return }

        setLoading(true)
        setErrors({})
        try {
            const data = await apiFetch(`/perfil/${user.username}`, 'PUT', { name, bio })
            onUserChange({ name: data.name, bio: data.bio })
            onToast(data.message, 'success')
        } catch (err) {
            setErrors({ general: err.message || 'Erro ao salvar' })
        } finally {
            setLoading(false)
        }
    }

    const inp = err => ({
        width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14, boxSizing: 'border-box',
        border: `1.5px solid ${err ? '#dc2626' : '#dddfe2'}`, outline: 'none',
        fontFamily: 'inherit', transition: 'border-color .15s',
        color: '#1c1e21', background: '#fff',
    })

    return (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #dddfe2', overflow: 'hidden', marginBottom: 16, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f2f5' }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>
                    👤 Dados pessoais
                </h2>
            </div>
            <form onSubmit={handleSave} style={{ padding: 20 }}>
                {errors.general && (
                    <div style={{ background: '#fee2e2', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#dc2626' }}>
                        {errors.general}
                    </div>
                )}

                {/* Username — somente leitura */}
                <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1c1e21', marginBottom: 6 }}>
                        Nome de usuário
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                            type="text" value={`@${user.username}`} disabled
                            style={{ ...inp(false), background: '#f9fafb', color: '#65676b', cursor: 'not-allowed', flex: 1 }}
                        />
                        <span style={{ fontSize: 12, color: '#65676b', whiteSpace: 'nowrap', background: '#f0f2f5', padding: '6px 10px', borderRadius: 6 }}>
                            🔒 Não editável
                        </span>
                    </div>
                    <p style={{ fontSize: 12, color: '#65676b', margin: '4px 0 0' }}>O nome de usuário não pode ser alterado após o cadastro.</p>
                </div>

                {/* Nome completo */}
                <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1c1e21', marginBottom: 6 }}>
                        Nome completo *
                    </label>
                    <input
                        type="text" value={name} placeholder="Seu nome completo"
                        onChange={e => setName(e.target.value)}
                        style={inp(errors.name)}
                        onFocus={e => e.target.style.borderColor = '#3b5998'}
                        onBlur={e => e.target.style.borderColor = errors.name ? '#dc2626' : '#dddfe2'}
                    />
                    {errors.name && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{errors.name}</p>}
                </div>

                {/* Bio */}
                <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1c1e21', marginBottom: 6 }}>
                        Bio <span style={{ fontWeight: 400, color: '#65676b' }}>(opcional)</span>
                    </label>
                    <textarea
                        value={bio} rows={3}
                        placeholder="Conte um pouco sobre você... curso, interesses, projetos"
                        onChange={e => setBio(e.target.value)}
                        style={{ ...inp(errors.bio), resize: 'vertical', lineHeight: 1.6 }}
                        onFocus={e => e.target.style.borderColor = '#3b5998'}
                        onBlur={e => e.target.style.borderColor = errors.bio ? '#dc2626' : '#dddfe2'}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                        {errors.bio ? <p style={{ fontSize: 12, color: '#dc2626', margin: 0 }}>{errors.bio}</p> : <span />}
                        <span style={{ fontSize: 12, color: bio.length > 280 ? '#dc2626' : '#65676b' }}>
                            {bio.length}/300
                        </span>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" disabled={loading} style={{
                        padding: '9px 22px', borderRadius: 8, border: 'none',
                        background: loading ? '#93acd8' : '#3b5998',
                        color: '#fff', fontWeight: 700, fontSize: 14,
                        cursor: loading ? 'not-allowed' : 'pointer',
                    }}>
                        {loading ? 'Salvando...' : '💾 Salvar dados'}
                    </button>
                </div>
            </form>
        </div>
    )
}

// ── Seção: Alterar senha ──────────────────────────────────────────────────────
function PasswordSection({ user, onToast }) {
    const [form, setForm]     = useState({ current_password: '', password: '', password_confirmation: '' })
    const [errors, setErrors] = useState({})
    const [loading, setLoading] = useState(false)
    const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false })

    function set(field) { return e => setForm(f => ({ ...f, [field]: e.target.value })) }
    function togglePass(field) { setShowPass(s => ({ ...s, [field]: !s[field] })) }

    function validate() {
        const errs = {}
        if (!form.current_password)         errs.current_password = 'Informe a senha atual'
        if (!form.password)                 errs.password         = 'Informe a nova senha'
        if (form.password.length < 8)       errs.password         = 'Mínimo 8 caracteres'
        if (form.password !== form.password_confirmation)
            errs.password_confirmation = 'As senhas não coincidem'
        if (form.current_password === form.password)
            errs.password = 'A nova senha deve ser diferente da atual'
        return errs
    }

    async function handleSave(e) {
        e.preventDefault()
        const errs = validate()
        if (Object.keys(errs).length > 0) { setErrors(errs); return }
        setLoading(true)
        setErrors({})
        try {
            const data = await apiFetch(`/perfil/${user.username}/senha`, 'PUT', form)
            setForm({ current_password: '', password: '', password_confirmation: '' })
            onToast(data.message, 'success')
        } catch (err) {
            // Pode vir erro de validação do Laravel (senha atual incorreta)
            try {
                const parsed = JSON.parse(err.message)
                setErrors(parsed.errors || { general: err.message })
            } catch {
                setErrors({ current_password: err.message })
            }
        } finally {
            setLoading(false)
        }
    }

    const strengthScore = (() => {
        const p = form.password
        if (!p) return 0
        let s = 0
        if (p.length >= 8)          s++
        if (p.length >= 12)         s++
        if (/[A-Z]/.test(p))        s++
        if (/[0-9]/.test(p))        s++
        if (/[^A-Za-z0-9]/.test(p)) s++
        return s
    })()

    const strengthLabel = ['', 'Fraca', 'Razoável', 'Boa', 'Forte', 'Muito forte'][strengthScore]
    const strengthColor = ['', '#dc2626', '#d97706', '#0ea5e9', '#059669', '#059669'][strengthScore]

    function PasswordField({ label, field, placeholder, toggleKey }) {
        return (
            <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1c1e21', marginBottom: 6 }}>{label}</label>
                <div style={{ position: 'relative' }}>
                    <input
                        type={showPass[toggleKey] ? 'text' : 'password'}
                        value={form[field]}
                        placeholder={placeholder}
                        onChange={set(field)}
                        style={{
                            width: '100%', padding: '10px 44px 10px 14px', borderRadius: 8, fontSize: 14,
                            border: `1.5px solid ${errors[field] ? '#dc2626' : '#dddfe2'}`,
                            outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .15s',
                            color: '#1c1e21', background: '#fff',
                        }}
                        onFocus={e => e.target.style.borderColor = '#3b5998'}
                        onBlur={e => e.target.style.borderColor = errors[field] ? '#dc2626' : '#dddfe2'}
                    />
                    <button type="button" onClick={() => togglePass(toggleKey)} style={{
                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#65676b', padding: 0,
                    }}>
                        {showPass[toggleKey] ? '🙈' : '👁️'}
                    </button>
                </div>
                {errors[field] && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{errors[field]}</p>}
            </div>
        )
    }

    return (
        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #dddfe2', overflow: 'hidden', marginBottom: 16, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f0f2f5' }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>
                    🔒 Alterar senha
                </h2>
            </div>
            <form onSubmit={handleSave} style={{ padding: 20 }}>
                {errors.general && (
                    <div style={{ background: '#fee2e2', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#dc2626' }}>
                        {errors.general}
                    </div>
                )}

                <PasswordField label="Senha atual *" field="current_password" placeholder="••••••••" toggleKey="current" />
                <PasswordField label="Nova senha *" field="password" placeholder="Mínimo 8 caracteres" toggleKey="new" />

                {/* Barra de força da senha */}
                {form.password.length > 0 && (
                    <div style={{ marginTop: -8, marginBottom: 16 }}>
                        <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                            {[1,2,3,4,5].map(i => (
                                <div key={i} style={{
                                    flex: 1, height: 4, borderRadius: 2,
                                    background: i <= strengthScore ? strengthColor : '#e5e7eb',
                                    transition: 'background .2s',
                                }} />
                            ))}
                        </div>
                        <span style={{ fontSize: 12, color: strengthColor, fontWeight: 600 }}>
                            {strengthLabel}
                        </span>
                    </div>
                )}

                <PasswordField label="Confirmar nova senha *" field="password_confirmation" placeholder="Repita a nova senha" toggleKey="confirm" />

                <div style={{ background: '#f0f2f5', borderRadius: 8, padding: '10px 14px', marginBottom: 20, fontSize: 13, color: '#65676b', lineHeight: 1.5 }}>
                    💡 Use uma combinação de letras maiúsculas, minúsculas, números e símbolos para criar uma senha forte.
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" disabled={loading} style={{
                        padding: '9px 22px', borderRadius: 8, border: 'none',
                        background: loading ? '#93acd8' : '#3b5998',
                        color: '#fff', fontWeight: 700, fontSize: 14,
                        cursor: loading ? 'not-allowed' : 'pointer',
                    }}>
                        {loading ? 'Salvando...' : '🔑 Alterar senha'}
                    </button>
                </div>
            </form>
        </div>
    )
}

// ── Seção: Zona de perigo ─────────────────────────────────────────────────────
function DangerZone({ user }) {
    const [confirm, setConfirm] = useState(false)
    return (
        <div style={{ background: '#fff', borderRadius: 10, border: '1.5px solid #fca5a5', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #fee2e2', background: '#fff5f5' }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#dc2626', fontFamily: 'Georgia, serif' }}>
                    ⚠️ Zona de perigo
                </h2>
            </div>
            <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <p style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 600, color: '#1c1e21' }}>Excluir minha conta</p>
                        <p style={{ margin: 0, fontSize: 13, color: '#65676b' }}>
                            Todos os seus posts e comentários serão removidos. Esta ação é irreversível.
                        </p>
                    </div>
                    <button onClick={() => setConfirm(true)} style={{
                        padding: '9px 18px', borderRadius: 8, border: '1.5px solid #dc2626',
                        background: '#fff', color: '#dc2626', fontWeight: 700, fontSize: 14, cursor: 'pointer',
                        transition: 'all .15s', flexShrink: 0,
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#dc2626'; e.currentTarget.style.color = '#fff' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#dc2626' }}
                    >
                        Excluir conta
                    </button>
                </div>

                {confirm && (
                    <div style={{ marginTop: 16, background: '#fee2e2', borderRadius: 8, padding: '14px 16px', border: '1px solid #fca5a5' }}>
                        <p style={{ margin: '0 0 12px', fontSize: 14, color: '#991b1b', fontWeight: 600 }}>
                            Tem certeza? Esta ação não pode ser desfeita.
                        </p>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button onClick={() => setConfirm(false)} style={{ padding: '7px 16px', borderRadius: 6, border: '1px solid #fca5a5', background: '#fff', color: '#dc2626', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                                Cancelar
                            </button>
                            <button style={{ padding: '7px 16px', borderRadius: 6, border: 'none', background: '#dc2626', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                                Sim, excluir minha conta
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function EditProfile() {
    const { user: initialUser } = usePage().props
    const [user,   setUser]     = useState(initialUser)
    const [toast,  setToast]    = useState({ message: '', type: 'success' })

    function showToast(message, type = 'success') {
        setToast({ message, type })
        setTimeout(() => setToast({ message: '', type: 'success' }), 4000)
    }

    function handleAvatarChange(avatar) {
        setUser(u => ({ ...u, avatar }))
    }

    function handleUserChange(data) {
        setUser(u => ({ ...u, ...data }))
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f0f2f5', fontFamily: 'Helvetica Neue, Arial, sans-serif' }}>
            <Navbar />

            {/* Toast de feedback */}
            <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast({ message: '', type: 'success' })}
            />

            <div style={{ maxWidth: 860, margin: '0 auto', padding: '24px 16px' }}>

                {/* Cabeçalho da página */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                    <button onClick={() => router.visit(`/perfil/${user.username}`)} style={{
                        background: '#fff', border: '1px solid #dddfe2', borderRadius: 8,
                        padding: '7px 14px', cursor: 'pointer', fontSize: 13,
                        color: '#65676b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6,
                    }}>
                        ← Voltar ao perfil
                    </button>
                    <div style={{ flex: 1 }}>
                        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>
                            ⚙️ Editar perfil
                        </h1>
                        <p style={{ margin: '2px 0 0', fontSize: 13, color: '#65676b' }}>
                            @{user.username}
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>

                    {/* Coluna principal */}
                    <div style={{ flex: 1, minWidth: 300 }}>
                        <AvatarSection   user={user} onToast={showToast} onAvatarChange={handleAvatarChange} />
                        <PersonalSection user={user} onToast={showToast} onUserChange={handleUserChange} />
                        <PasswordSection user={user} onToast={showToast} />
                        <DangerZone      user={user} />
                    </div>

                    {/* Preview lateral */}
                    <div style={{ width: 240, flexShrink: 0 }}>
                        <div style={{ background: '#fff', borderRadius: 10, border: '1px solid #dddfe2', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.08)', position: 'sticky', top: 70 }}>
                            <div style={{ background: 'linear-gradient(135deg,#3b5998,#8b5cf6)', height: 70, position: 'relative' }}>
                                <div style={{ position: 'absolute', bottom: -36, left: 16 }}>
                                    <AvatarPreview name={user.name} avatar={user.avatar} size={72} />
                                </div>
                            </div>
                            <div style={{ padding: '44px 16px 16px' }}>
                                <div style={{ fontWeight: 700, fontSize: 15, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>
                                    {user.name}
                                </div>
                                <div style={{ fontSize: 13, color: '#65676b', marginBottom: 8 }}>@{user.username}</div>
                                {user.bio && (
                                    <p style={{ fontSize: 13, color: '#3e4047', lineHeight: 1.5, margin: 0, wordBreak: 'break-word' }}>
                                        {user.bio}
                                    </p>
                                )}
                                <div style={{ marginTop: 10, fontSize: 12, color: '#65676b', borderTop: '1px solid #f0f2f5', paddingTop: 10 }}>
                                    👁️ <strong>Pré-visualização</strong> — assim seu perfil aparece para outros usuários.
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
