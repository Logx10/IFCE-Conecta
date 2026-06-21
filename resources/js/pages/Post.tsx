// @ts-nocheck
import { useState, useRef } from 'react'
import { usePage, router } from '@inertiajs/react'
import Navbar from '../components/Navbar'
import { useLike } from '../hooks/useLike'
import { apiFetch } from '../hooks/useApi'

// ── Auth helper ───────────────────────────────────────────────────────────────
function useAuth() {
    const { auth } = usePage().props
    function requireAuth(action) {
        if (!auth?.user) { router.visit('/login'); return false }
        action(); return true
    }
    return { user: auth?.user, requireAuth }
}

// ── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ name, avatar, size = 40 }) {
    const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??'
    const colors   = ['#3b5998','#8b5cf6','#059669','#dc2626','#d97706','#0ea5e9','#ec4899']
    const color    = colors[name?.charCodeAt(0) % colors.length] || '#3b5998'
    if (avatar) return <img src={avatar} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
    return (
        <div style={{ width: size, height: size, borderRadius: '50%', background: color, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: size * 0.35, fontFamily: 'Georgia, serif' }}>
            {initials}
        </div>
    )
}

// ── Modal de confirmação de deleção ───────────────────────────────────────────
function ConfirmDeleteModal({ message, onConfirm, onCancel, loading }) {
    return (
        <>
            <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)', zIndex: 400 }} />
            <div style={{
                position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                background: '#fff', borderRadius: 12, padding: 28, zIndex: 401,
                width: '100%', maxWidth: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
                textAlign: 'center',
            }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
                <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>
                    Confirmar exclusão
                </h3>
                <p style={{ margin: '0 0 24px', fontSize: 14, color: '#65676b', lineHeight: 1.5 }}>
                    {message}
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                    <button onClick={onCancel} style={{ padding: '10px 24px', borderRadius: 8, border: '1.5px solid #dddfe2', background: '#fff', color: '#1c1e21', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                        Cancelar
                    </button>
                    <button onClick={onConfirm} disabled={loading} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: loading ? '#f87171' : '#dc2626', color: '#fff', fontWeight: 700, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer' }}>
                        {loading ? 'Excluindo...' : 'Sim, excluir'}
                    </button>
                </div>
            </div>
        </>
    )
}

// ── Menu "⋯" de ações (editar/deletar) ───────────────────────────────────────
function ActionMenu({ onEdit, onDelete, isOpen, setIsOpen }) {
    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={e => { e.stopPropagation(); setIsOpen(o => !o) }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#65676b', fontSize: 18, padding: '2px 6px', borderRadius: 6, lineHeight: 1 }}
                onMouseEnter={e => e.currentTarget.style.background = '#f0f2f5'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
                title="Opções"
            >
                ···
            </button>
            {isOpen && (
                <>
                    {/* Fechar ao clicar fora */}
                    <div onClick={() => setIsOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 50 }} />
                    <div style={{
                        position: 'absolute', right: 0, top: '100%', marginTop: 4,
                        background: '#fff', borderRadius: 8, border: '1px solid #dddfe2',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.15)', zIndex: 51, minWidth: 140, overflow: 'hidden',
                    }}>
                        <button onClick={() => { onEdit(); setIsOpen(false) }} style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', padding: '10px 16px', cursor: 'pointer', fontSize: 14, color: '#1c1e21', display: 'flex', alignItems: 'center', gap: 8 }}
                            onMouseEnter={e => e.currentTarget.style.background = '#f0f2f5'}
                            onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                            ✏️ Editar
                        </button>
                        <button onClick={() => { onDelete(); setIsOpen(false) }} style={{ width: '100%', textAlign: 'left', border: 'none', background: 'none', padding: '10px 16px', cursor: 'pointer', fontSize: 14, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}
                            onMouseEnter={e => e.currentTarget.style.background = '#fff5f5'}
                            onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        >
                            🗑️ Excluir
                        </button>
                    </div>
                </>
            )}
        </div>
    )
}

// ── Comentário individual ─────────────────────────────────────────────────────
function Comment({ comment, postId, onDeleted }) {
    const { user, requireAuth } = useAuth()
    const { liked, likesCount, toggle: toggleLike } = useLike(
        'comment', comment.id, comment.is_liked || false, comment.likes_count || 0
    )

    const [showReply,   setShowReply]   = useState(false)
    const [replyText,   setReplyText]   = useState('')
    const [replying,    setReplying]    = useState(false)

    // Edição inline do comentário
    const [isEditing,   setIsEditing]   = useState(false)
    const [editBody,    setEditBody]    = useState(comment.body)
    const [editLoading, setEditLoading] = useState(false)
    const [editError,   setEditError]   = useState('')
    const [body,        setBody]        = useState(comment.body)  // corpo exibido (atualizado após edição)

    // Menu e confirmação de deleção
    const [menuOpen,    setMenuOpen]    = useState(false)
    const [confirmDel,  setConfirmDel]  = useState(false)
    const [delLoading,  setDelLoading]  = useState(false)

    // Só o autor e moderadores veem o menu
    const canEdit = user && (user.id === comment.author?.id || user.role === 'admin' || user.role === 'moderator')

    async function saveEdit() {
        if (!editBody.trim() || editBody.length < 3) { setEditError('Mínimo 3 caracteres'); return }
        setEditLoading(true); setEditError('')
        try {
            const data = await apiFetch(`/comments/${comment.id}`, 'PUT', { body: editBody })
            setBody(data.body)
            setIsEditing(false)
        } catch (err) {
            setEditError(err.message || 'Erro ao salvar')
        } finally {
            setEditLoading(false)
        }
    }

    async function deleteComment() {
        setDelLoading(true)
        try {
            await apiFetch(`/comments/${comment.id}`, 'DELETE')
            setConfirmDel(false)
            onDeleted?.(comment.id)  // avisa o pai para remover da lista
        } catch (err) {
            setDelLoading(false)
            setConfirmDel(false)
            alert('Erro ao excluir: ' + err.message)
        }
    }

    function handleReplyClick() { requireAuth(() => setShowReply(s => !s)) }

    function handleReply(e) {
        e.preventDefault()
        if (!replyText.trim() || replyText.length < 3) return
        setReplying(true)
        router.post(`/posts/${postId}/comments`, { body: replyText, parent_id: comment.id }, {
            onSuccess: () => { setReplyText(''); setShowReply(false); setReplying(false) },
            onError:   ()  => setReplying(false),
        })
    }

    return (
        <>
            <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', gap: 10 }}>
                    <Avatar name={comment.author?.name} avatar={comment.author?.avatar} size={38} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                        {/* Balão do comentário */}
                        <div style={{ background: '#f0f2f5', borderRadius: 12, padding: '10px 14px', display: 'inline-block', maxWidth: '100%', width: isEditing ? '100%' : 'auto' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 700, fontSize: 13, color: '#1c1e21' }}>{comment.author?.name}</span>
                                {comment.is_solution && <span style={{ fontSize: 11, background: '#d1fae5', color: '#065f46', borderRadius: 4, padding: '1px 6px', fontWeight: 600 }}>✅ Solução</span>}
                                {/* Menu de ações — só para autor/moderador */}
                                {canEdit && !isEditing && (
                                    <div style={{ marginLeft: 'auto' }}>
                                        <ActionMenu
                                            isOpen={menuOpen}
                                            setIsOpen={setMenuOpen}
                                            onEdit={() => { setEditBody(body); setIsEditing(true) }}
                                            onDelete={() => setConfirmDel(true)}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Modo de visualização */}
                            {!isEditing && (
                                <p style={{ margin: 0, fontSize: 14, color: '#1c1e21', lineHeight: 1.5 }}>{body}</p>
                            )}

                            {/* Modo de edição inline */}
                            {isEditing && (
                                <div style={{ width: '100%' }}>
                                    <textarea
                                        value={editBody}
                                        rows={3}
                                        autoFocus
                                        onChange={e => setEditBody(e.target.value)}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: `1.5px solid ${editError ? '#dc2626' : '#3b5998'}`, outline: 'none', fontSize: 14, fontFamily: 'inherit', resize: 'none', lineHeight: 1.5, boxSizing: 'border-box', background: '#fff', color: '#1c1e21' }}
                                    />
                                    {editError && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{editError}</p>}
                                    <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' }}>
                                        <button onClick={() => { setIsEditing(false); setEditError('') }} style={{ padding: '6px 14px', borderRadius: 6, border: '1.5px solid #dddfe2', background: '#fff', color: '#1c1e21', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                                            Cancelar
                                        </button>
                                        <button onClick={saveEdit} disabled={editLoading} style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: editLoading ? '#93acd8' : '#3b5998', color: '#fff', fontWeight: 700, fontSize: 13, cursor: editLoading ? 'not-allowed' : 'pointer' }}>
                                            {editLoading ? 'Salvando...' : 'Salvar'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Ações abaixo do balão */}
                        {!isEditing && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4, padding: '0 4px' }}>
                                <span style={{ fontSize: 12, color: '#65676b' }}>{comment.created_at}</span>
                                <button onClick={toggleLike} style={{ background: 'none', border: 'none', fontSize: 12, fontWeight: 700, color: liked ? '#3b5998' : '#65676b', cursor: 'pointer', padding: 0 }}>
                                    👍 {liked ? 'Curtido' : 'Curtir'}{likesCount > 0 && ` · ${likesCount}`}
                                </button>
                                <button onClick={handleReplyClick} style={{ background: 'none', border: 'none', fontSize: 12, fontWeight: 700, color: '#65676b', cursor: 'pointer', padding: 0 }}>
                                    💬 Responder
                                </button>
                            </div>
                        )}

                        {/* Caixa de resposta */}
                        {showReply && user && (
                            <form onSubmit={handleReply} style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'flex-start' }}>
                                <Avatar name={user.name} avatar={user.avatar} size={28} />
                                <textarea value={replyText} rows={2} placeholder={`Responder para ${comment.author?.name}...`}
                                    onChange={e => setReplyText(e.target.value)}
                                    style={{ flex: 1, padding: '8px 12px', borderRadius: 20, border: '1.5px solid #dddfe2', outline: 'none', fontSize: 13, fontFamily: 'inherit', resize: 'none', lineHeight: 1.4, color: '#1c1e21', background: '#fff' }}
                                    onFocus={e => e.target.style.borderColor = '#3b5998'}
                                    onBlur={e => e.target.style.borderColor = '#dddfe2'}
                                />
                                <button type="submit" disabled={replying || replyText.length < 3} style={{ padding: '8px 14px', borderRadius: 20, border: 'none', background: replying || replyText.length < 3 ? '#93acd8' : '#3b5998', color: '#fff', fontWeight: 600, fontSize: 13, cursor: replying || replyText.length < 3 ? 'not-allowed' : 'pointer', flexShrink: 0 }}>
                                    {replying ? '...' : '↑'}
                                </button>
                            </form>
                        )}

                        {/* Replies */}
                        {comment.replies?.length > 0 && (
                            <div style={{ marginLeft: 16, borderLeft: '2px solid #e4e6ea', paddingLeft: 16, marginTop: 8 }}>
                                {comment.replies.map(reply => (
                                    <div key={reply.id} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                                        <Avatar name={reply.author?.name} avatar={reply.author?.avatar} size={28} />
                                        <div style={{ flex: 1 }}>
                                            <div style={{ background: '#f0f2f5', borderRadius: 12, padding: '8px 12px', display: 'inline-block', maxWidth: '100%' }}>
                                                <div style={{ fontWeight: 700, fontSize: 12, color: '#1c1e21', marginBottom: 2 }}>{reply.author?.name}</div>
                                                <p style={{ margin: 0, fontSize: 13, color: '#1c1e21', lineHeight: 1.5 }}>{reply.body}</p>
                                            </div>
                                            <div style={{ fontSize: 11, color: '#65676b', marginTop: 3, padding: '0 4px' }}>{reply.created_at}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de confirmação de deleção */}
            {confirmDel && (
                <ConfirmDeleteModal
                    message="Tem certeza que deseja excluir este comentário? Esta ação não pode ser desfeita."
                    onConfirm={deleteComment}
                    onCancel={() => setConfirmDel(false)}
                    loading={delLoading}
                />
            )}
        </>
    )
}

// ── Caixa de novo comentário ──────────────────────────────────────────────────
function CommentBox({ postId, postStatus }) {
    const { user, requireAuth } = useAuth()
    const [commentText, setCommentText] = useState('')
    const [commenting,  setCommenting]  = useState(false)
    const textareaRef = useRef(null)

    function handleSubmit(e) {
        e.preventDefault()
        requireAuth(() => {
            if (!commentText.trim() || commentText.length < 3) return
            setCommenting(true)
            router.post(`/posts/${postId}/comments`, { body: commentText }, {
                onSuccess: () => { setCommentText(''); setCommenting(false) },
                onError:   ()  => setCommenting(false),
            })
        })
    }

    if (postStatus === 'locked') {
        return (
            <div style={{ background: '#fff3cd', borderRadius: 10, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#856404' }}>
                <span style={{ fontSize: 20 }}>🔒</span>
                Este post está bloqueado para novos comentários.
            </div>
        )
    }

    if (!user) {
        return (
            <div style={{ background: '#e7f0fd', borderRadius: 10, padding: '16px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 22 }}>💬</span>
                    <span style={{ fontSize: 14, color: '#1c1e21' }}>Faça login para comentar nesta publicação.</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => router.visit('/login')} style={{ padding: '7px 16px', borderRadius: 8, border: 'none', background: '#3b5998', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>Entrar</button>
                    <button onClick={() => router.visit('/register')} style={{ padding: '7px 16px', borderRadius: 8, border: '1.5px solid #3b5998', background: '#fff', color: '#3b5998', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Criar conta</button>
                </div>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'flex-start' }}>
            <Avatar name={user.name} avatar={user.avatar} size={38} />
            <div style={{ flex: 1 }}>
                <textarea ref={textareaRef} value={commentText} rows={3} placeholder="Escreva um comentário..."
                    onChange={e => setCommentText(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 20, border: '1.5px solid #dddfe2', outline: 'none', fontSize: 14, fontFamily: 'inherit', resize: 'none', lineHeight: 1.5, boxSizing: 'border-box', color: '#1c1e21', background: '#fff' }}
                    onFocus={e => e.target.style.borderColor = '#3b5998'}
                    onBlur={e => e.target.style.borderColor = '#dddfe2'}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                    <span style={{ fontSize: 12, color: commentText.length > 0 && commentText.length < 3 ? '#dc2626' : '#65676b' }}>
                        {commentText.length > 0 && commentText.length < 3 ? 'Mínimo 3 caracteres' : ''}
                    </span>
                    <button type="submit" disabled={commenting || commentText.length < 3} style={{ padding: '8px 20px', borderRadius: 20, border: 'none', background: commenting || commentText.length < 3 ? '#93acd8' : '#3b5998', color: '#fff', fontWeight: 600, fontSize: 13, cursor: commenting || commentText.length < 3 ? 'not-allowed' : 'pointer' }}>
                        {commenting ? 'Enviando...' : '📢 Comentar'}
                    </button>
                </div>
            </div>
        </form>
    )
}

// ── Modal de edição do post ───────────────────────────────────────────────────
function EditPostModal({ post, onClose, onSaved }) {
    const [title,   setTitle]   = useState(post.title)
    const [body,    setBody]    = useState(post.body)
    const [loading, setLoading] = useState(false)
    const [errors,  setErrors]  = useState({})

    async function handleSave(e) {
        e.preventDefault()
        const errs = {}
        if (!title.trim() || title.length < 5)  errs.title = 'Mínimo 5 caracteres'
        if (!body.trim()  || body.length  < 20) errs.body  = 'Mínimo 20 caracteres'
        if (Object.keys(errs).length > 0) { setErrors(errs); return }

        setLoading(true)
        try {
            const data = await apiFetch(`/posts/${post.id}`, 'PUT', { title, body })
            onSaved(data)
            onClose()
        } catch (err) {
            setErrors({ general: err.message || 'Erro ao salvar' })
            setLoading(false)
        }
    }

    const inp = err => ({
        width: '100%', padding: '10px 14px', borderRadius: 8, fontSize: 14,
        border: `1.5px solid ${err ? '#dc2626' : '#dddfe2'}`,
        outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
        transition: 'border-color .15s', color: '#1c1e21', background: '#fff',
    })

    return (
        <>
            <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', zIndex: 300 }} />
            <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '100%', maxWidth: 620, maxHeight: '90vh', background: '#fff', borderRadius: 12, zIndex: 301, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '18px 20px', borderBottom: '1px solid #dddfe2', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                    <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>✏️ Editar post</h2>
                    <button onClick={onClose} style={{ background: '#f0f2f5', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#65676b' }}>×</button>
                </div>
                <form onSubmit={handleSave} style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
                    {errors.general && (
                        <div style={{ background: '#fee2e2', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#dc2626' }}>
                            {errors.general}
                        </div>
                    )}
                    <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1c1e21', marginBottom: 6 }}>Título *</label>
                        <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                            style={inp(errors.title)}
                            onFocus={e => e.target.style.borderColor = '#3b5998'}
                            onBlur={e => e.target.style.borderColor = errors.title ? '#dc2626' : '#dddfe2'}
                        />
                        {errors.title && <p style={{ fontSize: 12, color: '#dc2626', margin: '4px 0 0' }}>{errors.title}</p>}
                    </div>
                    <div style={{ marginBottom: 20 }}>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1c1e21', marginBottom: 6 }}>Conteúdo *</label>
                        <textarea value={body} rows={10} onChange={e => setBody(e.target.value)}
                            style={{ ...inp(errors.body), resize: 'vertical', lineHeight: 1.6 }}
                            onFocus={e => e.target.style.borderColor = '#3b5998'}
                            onBlur={e => e.target.style.borderColor = errors.body ? '#dc2626' : '#dddfe2'}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                            {errors.body ? <p style={{ fontSize: 12, color: '#dc2626', margin: 0 }}>{errors.body}</p> : <span />}
                            <span style={{ fontSize: 12, color: body.length < 20 ? '#dc2626' : '#65676b' }}>{body.length} chars</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: 8, border: '1.5px solid #dddfe2', background: '#fff', color: '#1c1e21', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>Cancelar</button>
                        <button type="submit" disabled={loading} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: loading ? '#93acd8' : '#3b5998', color: '#fff', fontWeight: 700, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer' }}>
                            {loading ? 'Salvando...' : '💾 Salvar alterações'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    )
}

// ── Página do Post ────────────────────────────────────────────────────────────
export default function Post() {
    const { post: initialPost, comments: initialComments } = usePage().props
    const { user } = useAuth()

    // Estado local do post (atualizado após edição sem recarregar)
    const [post,        setPost]        = useState(initialPost)
    const [comments,    setComments]    = useState(initialComments?.data || [])
    const [showEdit,    setShowEdit]    = useState(false)
    const [menuOpen,    setMenuOpen]    = useState(false)
    const [confirmDel,  setConfirmDel]  = useState(false)
    const [delLoading,  setDelLoading]  = useState(false)

    const { liked, likesCount, toggle: handleLike } = useLike(
        'post', post.id, post.is_liked || false, post.likes_count || 0
    )

    const canEditPost = user && (user.id === post.author?.id || user.role === 'admin' || user.role === 'moderator')

    // Callback: post editado → atualiza estado local sem recarregar
    function handlePostSaved(data) {
        setPost(p => ({ ...p, title: data.title, body: data.body }))
    }

    // Callback: post deletado → volta para home
    async function handlePostDelete() {
        setDelLoading(true)
        try {
            await apiFetch(`/posts/${post.id}`, 'DELETE')
            router.visit('/')
        } catch (err) {
            setDelLoading(false)
            setConfirmDel(false)
            alert('Erro ao excluir: ' + err.message)
        }
    }

    // Callback: comentário deletado → remove da lista local
    function handleCommentDeleted(commentId) {
        setComments(cs => cs.filter(c => c.id !== commentId))
        setPost(p => ({ ...p, comments_count: Math.max(0, (p.comments_count || 1) - 1) }))
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f0f2f5', fontFamily: 'Helvetica Neue, Arial, sans-serif' }}>
            <Navbar />

            <div style={{ maxWidth: 800, margin: '0 auto', padding: '20px 16px' }}>
                {/* Card do Post */}
                <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #dddfe2', marginBottom: 16, boxShadow: '0 1px 2px rgba(0,0,0,0.08)', overflow: 'hidden' }}>

                    {/* Header */}
                    <div style={{ padding: '16px 20px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Avatar name={post.author?.name} avatar={post.author?.avatar} size={48} />
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 700, fontSize: 15, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>{post.author?.name}</span>
                                <span style={{ fontSize: 12, background: post.category?.color || '#3b5998', color: '#fff', borderRadius: 20, padding: '1px 10px', fontWeight: 600 }}>
                                    {post.category?.icon} {post.category?.name}
                                </span>
                            </div>
                            <span style={{ fontSize: 12, color: '#65676b' }}>{post.last_activity_at} · {post.views_count} visualizações</span>
                        </div>

                        {/* Menu de ações do post */}
                        {canEditPost && (
                            <ActionMenu
                                isOpen={menuOpen}
                                setIsOpen={setMenuOpen}
                                onEdit={() => setShowEdit(true)}
                                onDelete={() => setConfirmDel(true)}
                            />
                        )}
                    </div>

                    {/* Título */}
                    <div style={{ padding: '14px 20px 8px' }}>
                        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#1c1e21', fontFamily: 'Georgia, serif', lineHeight: 1.4 }}>
                            {post.title}
                        </h1>
                    </div>

                    {/* Tags */}
                    {post.tags?.length > 0 && (
                        <div style={{ padding: '0 20px 10px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {post.tags.map(tag => (
                                <span key={tag.id} style={{ fontSize: 12, color: '#3b5998', background: '#e7f0fd', borderRadius: 20, padding: '2px 10px', fontWeight: 600 }}>#{tag.name}</span>
                            ))}
                        </div>
                    )}

                    {/* Corpo */}
                    <div style={{ padding: '4px 20px 16px' }}>
                        {post.body?.split('\n').map((line, i) => (
                            <p key={i} style={{ margin: '0 0 12px', fontSize: 15, color: '#1c1e21', lineHeight: 1.7 }}>{line || <br />}</p>
                        ))}
                    </div>

                    {/* Contadores */}
                    <div style={{ padding: '8px 20px', borderTop: '1px solid #f0f2f5', display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 13, color: '#65676b', display: 'flex', alignItems: 'center', gap: 4 }}>
                            {likesCount > 0 && <><span>👍</span> {likesCount} curtida{likesCount > 1 ? 's' : ''}</>}
                        </span>
                        <span style={{ fontSize: 13, color: '#65676b' }}>
                            {post.comments_count} comentário{post.comments_count !== 1 ? 's' : ''}
                        </span>
                    </div>

                    {/* Botões de ação */}
                    <div style={{ display: 'flex', borderTop: '1px solid #dddfe2' }}>
                        {[
                            { icon: '👍', label: liked ? 'Curtido' : 'Curtir', action: handleLike, active: liked },
                            { icon: '💬', label: 'Comentar', action: () => {} },
                            { icon: '↗️', label: 'Compartilhar', action: () => {} },
                        ].map(btn => (
                            <button key={btn.label} onClick={btn.action} style={{ flex: 1, border: 'none', background: 'none', padding: '10px 0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: btn.active ? '#3b5998' : '#65676b', transition: 'background .15s' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#f0f2f5'}
                                onMouseLeave={e => e.currentTarget.style.background = 'none'}
                            >
                                <span style={{ fontSize: 16 }}>{btn.icon}</span>{btn.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Seção de comentários */}
                <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #dddfe2', padding: 20, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: '#1c1e21', fontFamily: 'Georgia, serif' }}>
                        💬 {post.comments_count} comentário{post.comments_count !== 1 ? 's' : ''}
                    </h3>

                    <CommentBox postId={post.id} postStatus={post.status} />

                    {comments.length === 0
                        ? (
                            <div style={{ textAlign: 'center', padding: '30px 0', color: '#65676b' }}>
                                <div style={{ fontSize: 40, marginBottom: 8 }}>💬</div>
                                <p style={{ margin: 0 }}>Nenhum comentário ainda. {user ? 'Seja o primeiro!' : 'Faça login para comentar!'}</p>
                            </div>
                        )
                        : comments.map(comment => (
                            <Comment
                                key={comment.id}
                                comment={comment}
                                postId={post.id}
                                onDeleted={handleCommentDeleted}
                            />
                        ))
                    }
                </div>
            </div>

            {/* Modal editar post */}
            {showEdit && (
                <EditPostModal
                    post={post}
                    onClose={() => setShowEdit(false)}
                    onSaved={handlePostSaved}
                />
            )}

            {/* Modal confirmar deleção do post */}
            {confirmDel && (
                <ConfirmDeleteModal
                    message="Tem certeza que deseja excluir este post? Todos os comentários também serão removidos. Esta ação não pode ser desfeita."
                    onConfirm={handlePostDelete}
                    onCancel={() => setConfirmDel(false)}
                    loading={delLoading}
                />
            )}
        </div>
    )
}
