
import Admin from './Admin'
//import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import ColectivaPage from './ColectivaPage'
import LibroPage from './LibroPage'
import InsultatorPage  from './InsultatorPage'
import { useEffect, useState } from 'react'

import {
    BrowserRouter,
    Routes,
    Route,
    NavLink,
    Link,
    useLocation,
    useParams
} from 'react-router-dom'

import './App.css'

// --------------------------------------------------
// TIPOS Y UTILIDADES
// --------------------------------------------------

type Post = {
    id: string
    title: string
    slug: string
    intro: string | null
    content: string
    author: string
    created_at: string
}

function formatDate(date: string) {
    return new Date(date).toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })

    
}

// --------------------------------------------------
// CABECERA
// --------------------------------------------------

function Header() {
    return (
        <header className="header">
            <Link className="logo" to="/">
                Cuaderno de JJ<span>.</span>
            </Link>

            <nav>
                <NavLink to="/libro">Cuando fuimos Dioses test</NavLink>
                <NavLink to="/textos">Miscelanea</NavLink>
                <NavLink to="/colectiva">Endecasilabeando</NavLink>
                <NavLink to="/insultator">Insultator</NavLink>
                <NavLink to="/acerca">Acerca de</NavLink>
            </nav>
        </header>
    )
}

// --------------------------------------------------
// PIE DE PAGINA
// --------------------------------------------------

function Footer() {
    return (
        <footer>
            <span>Cuaderno de JJ © 2026</span>
            <span>Un espacio para las palabras.</span>
        </footer>
    )
}

// --------------------------------------------------
// PAGINA DE INICIO
// --------------------------------------------------

function Home() {
    const [posts, setPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function loadPosts() {
            const { data, error } = await supabase
                .from('posts')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(4)

            if (error) {
                setError(error.message)
            } else {
                setPosts(data || [])
            }

            setLoading(false)
        }

        loadPosts()
    }, [])

    const featuredPost = posts[0]
    const otherPosts = posts.slice(1)

    return (
        <div className="home-page">

            {/* CABECERA EDITORIAL */}

            <section className="home-masthead">
                <div className="masthead-top">
                    <span>Mi blog tecno literario</span>
                </div>

                <h1>Cuaderno de JJ<span>.</span></h1>

                <div className="masthead-bottom">
                    <span>Un espacio para leer, pensar y jugar.</span>
                    <span>EDICIÓN DIGITAL · 2027</span>
                </div>
            </section>




<section className="home-book">
    <div className="home-book-cover">
        <img
            src="https://www.editoriallotoazul.com/media/lotoerizo/images/edition-197780.jpg"
            alt="Portada de Cuando fuimos Dioses"
        />
    </div>

    <div className="home-book-content">
        <span className="eyebrow">
            UNA NOVELA · JUAN JOSÉ GIL MÉNDEZ
        </span>

        <h2>Cuando fuimos Dioses<span>.</span></h2>

        <p className="home-book-subtitle">
            Una generación. Un lenguaje. Un mundo por construir.
        </p>

        <p>
            Una novela sobre programadores, tecnología, ideales
            y una generación que creyó que podía construir
            un mundo nuevo.
        </p>

        <Link to="/libro" className="home-book-link">
            DESCUBRIR EL LIBRO →
        </Link>
    </div>
</section>





            {/* TEXTO DESTACADO */}

            <section className="home-featured">
                <div className="home-section-heading">
                    <span>01 — EN PORTADA</span>
                    <span>LA ÚLTIMA PUBLICACIÓN</span>
                </div>

                {loading && <p>Cargando publicaciones...</p>}

                {error && (
                    <p className="error-message">
                        No se han podido cargar los textos: {error}
                    </p>
                )}

                {!loading && !error && !featuredPost && (
                    <p>Todavía no hay publicaciones. Pronto habrá palabras aquí.</p>
                )}

                {featuredPost && (
                    <article className="featured-article">
                        <div className="featured-copy">
                            <div className="featured-meta">
                                {formatDate(featuredPost.created_at)}
                            </div>

                            <h2>{featuredPost.title}</h2>

                            <p className="latest-intro">
                                {renderTextWithLinks(
                                    featuredPost.intro || (
                                        featuredPost.content.length > 140
                                            ? featuredPost.content.slice(0, 140).trimEnd() + '…'
                                            : featuredPost.content
                                    )
                                )}
                            </p>

                            <div className="featured-footer">
                                <span>Por {featuredPost.author || 'Anónimo'}</span>

                                <Link
                                    to={`/textos/${featuredPost.slug}`}
                                    className="read-link"
                                >
                                    Leer publicación →
                                </Link>
                            </div>
                        </div>


                    </article>
                )}
            </section>

            {/* OTRAS PUBLICACIONES */}

            {otherPosts.length > 0 && (
                <section className="home-latest">
                    <div className="home-section-heading">
                        <span>02 — RECIENTEMENTE</span>
                        <Link to="/textos">VER TODOS LOS TEXTOS →</Link>
                    </div>

                    <div className="home-latest-grid">
                        {otherPosts.map((post, index) => (
                            <article className="home-latest-item" key={post.id}>
                                <span className="latest-number">
                                    0{index + 2}
                                </span>

                                <h3>
                                    <Link to={`/textos/${post.slug}`}>
                                        {post.title}
                                    </Link>
                                </h3>

                                <p className="latest-intro">
                                    {post.intro || (
                                        post.content.length > 140
                                            ? post.content.slice(0, 140).trimEnd() + '…'
                                            : post.content
                                    )}
                                </p>

                                <Link
                                    to={`/textos/${post.slug}`}
                                    className="read-link"
                                >
                                    Leer texto →
                                </Link>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* ESCRITURA COLECTIVA */}

            <section className="home-collective">
                <div className="collective-decoration">02</div>

                <div className="home-collective-content">
                    <span>ESCRITURA COLECTIVA</span>

                    <h2>
                        Un poema.<br />
                        <em>Muchas voces.</em>
                    </h2>

                    <p>
                        Una obra que no pertenece a una sola persona.
                        Cada participante añade un verso.
                        Entre todos construimos algo que ninguno
                        habría escrito por separado.
                    </p>

                    <Link to="/colectiva" className="dark-button">
                        Entrar en el poema →
                    </Link>
                </div>
            </section>


        </div>
    )
}

// --------------------------------------------------
// PAGINA DE TEXTOS
// --------------------------------------------------

function Textos() {
    const [posts, setPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function loadPosts() {
            const { data, error } = await supabase
                .from('posts')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                setError(error.message)
            } else {
                setPosts(data || [])
            }

            setLoading(false)
        }

        loadPosts()
    }, [])

    return (
        <section className="page-content">
            <span className="eyebrow">01 — ESTO NO ES UN BLOG</span>

            <h1>Miscelanea</h1>

            <p className="page-intro">
                Relatos, poemas, fragmentos y otras formas
                de detener el tiempo.
            </p>

            {loading && <p>Cargando textos...</p>}

            {error && (
                <p className="error-message">
                    Error al cargar los textos: {error}
                </p>
            )}

            {!loading && !error && posts.length === 0 && (
                <p>Todavía no hay textos publicados.</p>
            )}

            <div className="editorial-list">
                {posts.map(post => (
                    <article className="editorial-card" key={post.id}>

                        <div className="editorial-meta">
                            <span>{formatDate(post.created_at)}</span>
                        </div>

                        <h2>
                            <Link to={`/textos/${post.slug}`}>
                                {post.title}
                            </Link>
                        </h2>

                        <p className="editorial-excerpt">
                            {renderTextWithLinks(
                                post.intro || (
                                    post.content.length > 220
                                        ? post.content.slice(0, 220).trimEnd() + '…'
                                        : post.content
                                )
                            )}
                        </p>

                        <div className="editorial-bottom">
                            <span>Por {post.author || 'Anónimo'}</span>

                            <Link
                                to={`/textos/${post.slug}`}
                                className="read-link"
                            >
                                Leer texto →
                            </Link>
                        </div>

                    </article>
                ))}
            </div>
        </section>
    )
}

// --------------------------------------------------
// PAGINA DE LECTURA INDIVIDUAL
// --------------------------------------------------

function TextoIndividual() {
    const { slug } = useParams()

    const [post, setPost] = useState<Post | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function loadPost() {
            setLoading(true)
            setError('')
            setPost(null)

            const { data, error } = await supabase
                .from('posts')
                .select('*')
                .eq('slug', slug)
                .single()

            if (error) {
                setError(error.message)
            } else {
                setPost(data)
            }

            setLoading(false)
        }

        loadPost()
    }, [slug])

    if (loading) {
        return (
            <section className="page-content">
                <p>Cargando texto...</p>
            </section>
        )
    }

    if (error || !post) {
        return (
            <section className="page-content">
                <h1>Texto no encontrado.</h1>
                <Link to="/textos" className="hero-link">
                    ← Volver a los textos
                </Link>
            </section>
        )
    }

    return (
        <article className="single-post">
            <Link to="/textos" className="back-link">
                ← Volver a Miscelanea
            </Link>

            <div className="single-post-meta">
                {formatDate(post.created_at)}
            </div>

            <h1>{post.title}</h1>

            {post.intro && (
                <div className="single-post-intro">
                    {renderTextWithLinks(post.intro)}
                </div>
            )}

            <div className="single-post-author">
                Por {post.author || 'Anónimo'}
            </div>

            <div className="single-post-content">
                {renderTextWithLinks(post.content)}
            </div>

            <div className="single-post-end">
                — Fin del texto —
            </div>
        </article>
    )
}



function renderTextWithLinks(text: string) {
    const parts = text.split(/(https?:\/\/[^\s]+|www\.[^\s]+)/gi)

    return parts.map((part, index) => {
        if (/^(https?:\/\/|www\.)/i.test(part)) {
            const url = part.startsWith('www.')
                ? `https://${part}`
                : part

            return (
                <a
                    key={index}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {part}
                </a>
            )
        }

        return part
    })
}



// --------------------------------------------------
// PAGINA ACERCA DE
// --------------------------------------------------



function Acerca() {
    return (
        <section className="page-content">
            <div className="about-layout">

                <div className="about-photo">
                    <img
                        src="/portrait.png"
                        alt="Retrato del autor"
                    />
                </div>

                <div className="about-copy">
                    <span className="eyebrow">EL AUTOR</span>

                    <h1>Juan José Gil Méndez</h1>

                    <p>
                        Soy (o lo fui) programador, hasta que la IA nos hizo
                        obsoletos. Desde entonces pienso y escribo sobre lo
                        que he visto e imaginado.
                    </p>

                    <p>
                        Pero el origen de esta novela vino por una lesión
                        de espalda que me mantuvo incapacitado, dolorido y
                        medicado durante meses. Durante ese tiempo, las
                        alucinaciones empezaron a controlar mi cerebro
                        hasta que un día empecé a vislumbrar la historia,
                        que es la mía, la de mi generación y la de este
                        mundo tan extraño en el que vivimos.
                    </p>


                    <h1>
                        ¿Hablamos?
                    </h1>
                    <p>
                        Si has leído algo que te ha gustado, si quieres comentar un texto o simplemente intercambiar impresiones, puedes encontrarme en Instagram.
                        @elultimolenguaje
                    </p>

                </div>

            </div>
        </section>
    )
}



// --------------------------------------------------
// PAGINA NO ENCONTRADA
// --------------------------------------------------

function NotFound() {
    return (
        <section className="page-content">
            <h1>Esta página no existe.</h1>
            <Link to="/" className="hero-link">
                Volver al inicio →
            </Link>
        </section>
    )
}

// --------------------------------------------------
// APLICACION PRINCIPAL
// --------------------------------------------------

function AppContent() {
    const location = useLocation()

    return (
        <div className="site">
            <Header />

            <main key={location.pathname}>
                <Routes>
                    <Route path="/libro" element={<LibroPage />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/textos" element={<Textos />} />
                    <Route path="/textos/:slug" element={<TextoIndividual />} />
                    <Route path="/colectiva" element={<ColectivaPage />} />
                    <Route path="/insultator" element={<InsultatorPage />} />
                    <Route path="/acerca" element={<Acerca />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>

            <Footer />
        </div>
    )
}

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    )
}

export default App
