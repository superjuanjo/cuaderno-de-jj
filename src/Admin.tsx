
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'

type Post = {
    id: string
    title: string
    slug: string
    intro: string | null
    content: string
    author: string
    created_at: string
}

type Contribution = {
    id: string
    poem_slug: string
    content: string
    author: string
    status: string
    created_at: string
}

type DuelProposal = {
    id: string
    insult_text: string
    author: string | null
    answers: {
        answer_text: string
        is_correct: boolean
    }[]
    status: string
    created_at: string
}

type EditorData = {
    id: string | null
    title: string
    slug: string
    intro: string
    content: string
    author: string
}

function emptyEditor(): EditorData {
    return {
        id: null,
        title: '',
        slug: '',
        intro: '',
        content: '',
        author: 'Anónimo'
    }
}

function createSlug(title: string) {
    return title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
}

// --------------------------------------------------
// ADMINISTRACION
// --------------------------------------------------

export default function Admin() {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [checkingAdmin, setCheckingAdmin] = useState(false)
    const [isAdmin, setIsAdmin] = useState(false)

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')

    const [posts, setPosts] = useState<Post[]>([])
    const [loadingPosts, setLoadingPosts] = useState(false)

    const [editing, setEditing] = useState(false)
    const [form, setForm] = useState<EditorData>(emptyEditor())
    const [saving, setSaving] = useState(false)

    const [contributions, setContributions] = useState<Contribution[]>([])
    const [loadingContributions, setLoadingContributions] = useState(false)

    const [duelProposals, setDuelProposals] = useState<DuelProposal[]>([])
    const [loadingDuelProposals, setLoadingDuelProposals] = useState(false)    

    // --------------------------------------------------
    // SESION
    // --------------------------------------------------

    useEffect(() => {
        let active = true

        async function loadSession() {
            const { data, error } = await supabase.auth.getSession()

            if (!active) return

            if (error) setError(error.message)

            setUser(data.session?.user ?? null)
            setLoading(false)
        }

        loadSession()

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        return () => {
            active = false
            subscription.unsubscribe()
        }
    }, [])

    // --------------------------------------------------
    // COMPROBAR ADMINISTRADOR
    // --------------------------------------------------

    useEffect(() => {
        let active = true

        async function checkAdmin() {
            if (!user) {
                setIsAdmin(false)
                setCheckingAdmin(false)
                return
            }

            setCheckingAdmin(true)

            const { data, error } = await supabase.rpc('is_admin')

            if (!active) return

            if (error) {
                setError(error.message)
                setIsAdmin(false)
            } else {
                setIsAdmin(data === true)
            }

            setCheckingAdmin(false)
        }

        checkAdmin()

        return () => {
            active = false
        }
    }, [user])

    // --------------------------------------------------
    // CARGAR TEXTOS
    // --------------------------------------------------

    async function loadPosts() {
        setLoadingPosts(true)
        setError('')

        const { data, error } = await supabase
            .from('posts')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            setError(error.message)
        } else {
            setPosts(data || [])
        }

        setLoadingPosts(false)
    }

    // --------------------------------------------------
    // MODERACION DE VERSOS
    // --------------------------------------------------

    async function loadContributions() {
        setLoadingContributions(true)

        const { data, error } = await supabase
            .from('contributions')
            .select('*')
            .eq('status', 'pending')
            .order('created_at', { ascending: true })

        if (error) {
            setError(error.message)
        } else {
            setContributions(data || [])
        }

        setLoadingContributions(false)
    }

    useEffect(() => {
        if (user && isAdmin) {
            loadPosts()
            loadContributions()
            loadDuelProposals()
        }
    }, [user, isAdmin])


async function loadDuelProposals() {
    setLoadingDuelProposals(true)

    const { data, error } = await supabase
        .from('duel_proposals')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: true })

    if (error) {
        setError(error.message)
    } else {
        setDuelProposals(data || [])
    }

    setLoadingDuelProposals(false)
}    

    async function moderateContribution(
        contribution: Contribution,
        status: 'approved' | 'rejected'
    ) {
        const { error } = await supabase
            .from('contributions')
            .update({ status })
            .eq('id', contribution.id)

        if (error) {
            setError(error.message)
            return
        }

        setContributions(current =>
            current.filter(item => item.id !== contribution.id)
        )
    }

async function approveDuelProposal(proposal: DuelProposal) {
    const { error } = await supabase.rpc('approve_duel_proposal', {
        p_proposal_id: proposal.id
    })

    if (error) {
        setError(error.message)
        return
    }

    setDuelProposals(current =>
        current.filter(item => item.id !== proposal.id)
    )
}

async function rejectDuelProposal(proposal: DuelProposal) {
    const { error } = await supabase
        .from('duel_proposals')
        .update({
            status: 'rejected',
            reviewed_at: new Date().toISOString()
        })
        .eq('id', proposal.id)
        .eq('status', 'pending')

    if (error) {
        setError(error.message)
        return
    }

    setDuelProposals(current =>
        current.filter(item => item.id !== proposal.id)
    )
}    

    async function deleteContribution(contribution: Contribution) {
        const confirmed = window.confirm(
            '¿Seguro que quieres eliminar este verso definitivamente?'
        )

        if (!confirmed) return

        const { error } = await supabase
            .from('contributions')
            .delete()
            .eq('id', contribution.id)

        if (error) {
            setError(error.message)
            return
        }

        setContributions(current =>
            current.filter(item => item.id !== contribution.id)
        )
    }

    // --------------------------------------------------
    // INICIAR Y CERRAR SESION
    // --------------------------------------------------

    async function handleLogin(e: FormEvent) {
        e.preventDefault()
        setError('')

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password
        })

        if (error) setError(error.message)
    }

    async function handleLogout() {
        await supabase.auth.signOut()
        setUser(null)
        setIsAdmin(false)
        setEditing(false)
        setPassword('')
    }

    // --------------------------------------------------
    // EDITOR
    // --------------------------------------------------

    function newPost() {
        setForm(emptyEditor())
        setError('')
        setEditing(true)
    }

    function editPost(post: Post) {
        setForm({
            id: post.id,
            title: post.title,
            slug: post.slug,
            intro: post.intro || '',
            content: post.content,
            author: post.author
        })

        setError('')
        setEditing(true)
    }

    function closeEditor() {
        setEditing(false)
        setForm(emptyEditor())
        setError('')
    }

    // --------------------------------------------------
    // GUARDAR TEXTO
    // --------------------------------------------------

    async function savePost(e: FormEvent) {
        e.preventDefault()

        setSaving(true)
        setError('')

        const slug = createSlug(form.slug || form.title)

        if (!slug) {
            setError('El título debe contener algún carácter válido.')
            setSaving(false)
            return
        }

        const postData = {
            title: form.title.trim(),
            slug,
            intro: form.intro.trim(),
            content: form.content,
            author: form.author.trim() || 'Anónimo'
        }

        let result

        if (form.id) {
            result = await supabase
                .from('posts')
                .update(postData)
                .eq('id', form.id)
        } else {
            result = await supabase
                .from('posts')
                .insert(postData)
        }

        if (result.error) {
            setError(result.error.message)
            setSaving(false)
            return
        }

        setSaving(false)
        setEditing(false)
        setForm(emptyEditor())

        await loadPosts()
    }

    // --------------------------------------------------
    // ELIMINAR TEXTO
    // --------------------------------------------------

    async function deletePost(post: Post) {
        const confirmed = window.confirm(
            `¿Seguro que quieres eliminar "${post.title}"?`
        )

        if (!confirmed) return

        setError('')

        const { error } = await supabase
            .from('posts')
            .delete()
            .eq('id', post.id)

        if (error) {
            setError(error.message)
        } else {
            await loadPosts()
        }
    }

    // --------------------------------------------------
    // PANTALLAS DE CARGA
    // --------------------------------------------------

    if (loading || checkingAdmin) {
        return (
            <section className="page-content">
                <p>Comprobando acceso...</p>
            </section>
        )
    }

    // --------------------------------------------------
    // LOGIN
    // --------------------------------------------------

    if (!user) {
        return (
            <section className="page-content admin-page">
                <span className="eyebrow">Cuaderno de JJ</span>

                <h1>Administración</h1>

                <p className="page-intro">
                    Acceso privado al cuaderno.
                </p>

                <form
                    onSubmit={handleLogin}
                    className="admin-form admin-login-form"
                >
                    <label htmlFor="admin-email">
                        Correo electrónico
                    </label>

                    <input
                        id="admin-email"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="admin-password">
                        Contraseña
                    </label>

                    <input
                        id="admin-password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" className="dark-button">
                        Entrar →
                    </button>
                </form>

                {error && <p className="error-message">{error}</p>}
            </section>
        )
    }

    // --------------------------------------------------
    // USUARIO SIN PERMISOS
    // --------------------------------------------------

    if (!isAdmin) {
        return (
            <section className="page-content admin-page">
                <h1>Acceso denegado</h1>

                <p>
                    Tu cuenta no tiene permisos de administración.
                </p>

                <button className="dark-button" onClick={handleLogout}>
                    Cerrar sesión
                </button>

                {error && <p className="error-message">{error}</p>}
            </section>
        )
    }

    // --------------------------------------------------
    // EDITOR DE TEXTOS
    // --------------------------------------------------

    if (editing) {
        return (
            <section className="page-content admin-page">
                <button
                    type="button"
                    className="back-link"
                    onClick={closeEditor}
                >
                    ← Volver al panel
                </button>

                <span className="eyebrow">Cuaderno de JJ · EDITOR</span>

                <h1>{form.id ? 'Editar texto' : 'Nuevo texto'}</h1>

                <form onSubmit={savePost} className="admin-form">

                    <label htmlFor="post-title">Título</label>

                    <input
                        id="post-title"
                        type="text"
                        value={form.title}
                        onChange={e => setForm({
                            ...form,
                            title: e.target.value
                        })}
                        required
                    />



                    <label htmlFor="post-intro">
                        Texto introductorio
                    </label>

                    <textarea
                        id="post-intro"
                        value={form.intro}
                        onChange={e => setForm({
                            ...form,
                            intro: e.target.value
                        })}
                        rows={4}
                        placeholder="Una breve presentación, explicación o contexto del texto..."
                    />



                    <label htmlFor="post-author">Autor</label>

                    <input
                        id="post-author"
                        type="text"
                        value={form.author}
                        onChange={e => setForm({
                            ...form,
                            author: e.target.value
                        })}
                    />

                    <label htmlFor="post-content">Contenido</label>

                    <textarea
                        id="post-content"
                        value={form.content}
                        onChange={e => setForm({
                            ...form,
                            content: e.target.value
                        })}
                        rows={18}
                        required
                        placeholder="Escribe aquí tu texto..."
                    />

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <div className="admin-actions">
                        <button
                            type="submit"
                            className="dark-button"
                            disabled={saving}
                        >
                            {saving ? 'Guardando...' : 'Guardar texto'}
                        </button>

                        <button
                            type="button"
                            className="admin-cancel"
                            onClick={closeEditor}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </section>
        )
    }

    // --------------------------------------------------
    // PANEL PRINCIPAL
    // --------------------------------------------------

    return (
        <section className="page-content admin-page">
            <span className="eyebrow">Cuaderno de JJ</span>

            <h1>Administración</h1>

            <p className="page-intro">
                Gestiona tus textos y las aportaciones de los lectores.
            </p>

            {/* TEXTOS */}

            <div className="admin-dashboard">
                <div className="admin-dashboard-header">
                    <h2>Mis textos</h2>

                    <button
                        className="dark-button"
                        onClick={newPost}
                    >
                        + Nuevo texto
                    </button>
                </div>

                {loadingPosts && <p>Cargando textos...</p>}

                {!loadingPosts && posts.length === 0 && (
                    <p>Todavía no has escrito ningún texto.</p>
                )}

                <div className="admin-post-list">
                    {posts.map(post => (
                        <article className="admin-post" key={post.id}>
                            <div>
                                <span className="admin-post-meta">
                                    {post.author || 'Anónimo'}
                                </span>

                                <h3>{post.title}</h3>
                            </div>

                            <div className="admin-post-actions">
                                <button onClick={() => editPost(post)}>
                                    Editar
                                </button>

                                <button
                                    className="admin-delete"
                                    onClick={() => deletePost(post)}
                                >
                                    Eliminar
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>

            {/* MODERACION DE VERSOS */}

            <div className="admin-dashboard">
                <div className="admin-dashboard-header">
                    <h2>
                        Moderación de versos ({contributions.length})
                    </h2>

                    <button
                        className="admin-cancel"
                        onClick={loadContributions}
                    >
                        Actualizar
                    </button>
                </div>

                {loadingContributions && (
                    <p>Cargando aportaciones...</p>
                )}

                {!loadingContributions && contributions.length === 0 && (
                    <p>No hay versos pendientes de revisión.</p>
                )}

                <div className="admin-post-list">
                    {contributions.map(item => (
                        <article className="admin-post" key={item.id}>
                            <div>
                                <span className="admin-post-meta">
                                    {item.author} · {' '}
                                    {new Date(item.created_at).toLocaleDateString()}
                                </span>

                                <h3>{item.content}</h3>
                            </div>

                            <div className="admin-post-actions">
                                <button
                                    onClick={() =>
                                        moderateContribution(item, 'approved')
                                    }
                                >
                                    Aprobar
                                </button>

                                <button
                                    onClick={() =>
                                        moderateContribution(item, 'rejected')
                                    }
                                >
                                    Rechazar
                                </button>

                                <button
                                    className="admin-delete"
                                    onClick={() => deleteContribution(item)}
                                >
                                    Eliminar
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>



<section className="admin-section">
    <div className="admin-section-header">
        <h2>Propuestas de duelos ({duelProposals.length})</h2>

        <button
            onClick={loadDuelProposals}
            disabled={loadingDuelProposals}
        >
            {loadingDuelProposals ? 'Cargando...' : 'Actualizar'}
        </button>
    </div>

    {duelProposals.length === 0 ? (
        <p>No hay propuestas pendientes.</p>
    ) : (
        <div className="admin-post-list">
            {duelProposals.map(proposal => (
                <article key={proposal.id} className="admin-post">
                    <div className="admin-post-meta">
                        Propuesta de {proposal.author || 'Anónimo'}
                        {' · '}
                        {new Date(proposal.created_at).toLocaleDateString()}
                    </div>

                    <h3>{proposal.insult_text}</h3>

                    <ul>
                        {proposal.answers.map((answer, index) => (
                            <li key={index}>
                                {answer.answer_text}
                                {answer.is_correct && (
                                    <strong> — Respuesta correcta</strong>
                                )}
                            </li>
                        ))}
                    </ul>

                    <div className="admin-post-actions">
                        <button
                            onClick={() => approveDuelProposal(proposal)}
                        >
                            Aprobar
                        </button>

                        <button
                            onClick={() => rejectDuelProposal(proposal)}
                        >
                            Rechazar
                        </button>
                    </div>
                </article>
            ))}
        </div>
    )}
</section>


            {error && <p className="error-message">{error}</p>}

            <div className="admin-logout">
                <button
                    className="admin-cancel"
                    onClick={handleLogout}
                >
                    Cerrar sesión
                </button>
            </div>
        </section>
    )
}
