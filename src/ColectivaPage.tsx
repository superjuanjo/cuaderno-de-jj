
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from './lib/supabase'

type Contribution = {
    id: string
    content: string
    author: string
    created_at: string
}

const POEM_SLUG = 'objetos-encontrados-en-un-cubo-de-basura'

export default function ColectivaPage() {
    const [verses, setVerses] = useState<Contribution[]>([])
    const [verse, setVerse] = useState('')
    const [author, setAuthor] = useState('')
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    useEffect(() => {
        async function loadVerses() {
            const { data, error } = await supabase
                .from('contributions')
                .select('id, content, author, created_at')
                .eq('poem_slug', POEM_SLUG)
                .eq('status', 'approved')
                .order('created_at', { ascending: true })

            if (error) {
                setError(error.message)
            } else {
                setVerses(data || [])
            }

            setLoading(false)
        }

        loadVerses()
    }, [])

    async function submitVerse(e: FormEvent) {
        e.preventDefault()

        setSending(true)
        setError('')
        setSuccess(false)

        const { error } = await supabase
            .from('contributions')
            .insert({
                poem_slug: POEM_SLUG,
                content: verse.trim(),
                author: author.trim() || 'Anónimo'
            })

        if (error) {
            setError(error.message)
        } else {
            setVerse('')
            setAuthor('')
            setSuccess(true)
        }

        setSending(false)
    }

    return (
        <section className="collective-layout">

            {/* COLUMNA IZQUIERDA: PARTICIPACIÓN */}

            <div className="collective-left">

                <span className="eyebrow">
                    02 — ESCRITURA COLECTIVA
                </span>

                <h1>
                    Endecasilabeando<br />
                </h1>

                <p className="collective-intro">
                    Un poema construido entre muchas personas.
                    Cada participante puede añadir un verso.
                    Próximamente se sorteará el libro Cuando fuimos dioses
                    entre todos los participantes
                </p>

                <div className="collective-rules">
                    <h2>Las reglas</h2>

                    <em> Primera regla </em>
                    <p> Ha de ser un endecasílabo (tener 11 sílabas). </p>
                    <em> Segunda regla </em>
                    <p> Debe ser algo que pueda encontrarse 
                        en un cubo de basura
                    </p>

                 
                </div>

                <div className="collective-form-section">
                    <h2>Añade tu verso</h2>

                    <p className="form-description">
                        Una línea más para construir algo entre todos.
                    </p>

                    <form
                        className="collective-form"
                        onSubmit={submitVerse}
                    >
                        <textarea
                            id="contribution-verse"
                            value={verse}
                            onChange={e => setVerse(e.target.value)}
                            maxLength={300}
                            rows={3}
                            required
                            placeholder="Escribe aquí tu verso..."
                        />

                        <div className="collective-form-bottom">
                            <input
                                id="contribution-author"
                                type="text"
                                value={author}
                                onChange={e => setAuthor(e.target.value)}
                                maxLength={60}
                                placeholder="Tu nombre o seudónimo (opcional)"
                            />

                            <span className="character-count">
                                {verse.length} / 300
                            </span>
                        </div>

                        <button
                            type="submit"
                            className="dark-button"
                            disabled={sending || !verse.trim()}
                        >
                            {sending ? 'Enviando...' : 'Enviar verso →'}
                        </button>
                    </form>

                    {success && (
                        <p className="contribution-success">
                            ¡Gracias! Tu verso ha sido enviado.
                            Aparecerá en el poema si es aprobado.
                        </p>
                    )}

                    {error && (
                        <p className="error-message">
                            No se ha podido enviar el verso: {error}
                        </p>
                    )}

                    <p className="collective-moderation-note">
                        Las aportaciones se revisan antes de publicarse.
                    </p>
                </div>

            </div>

            {/* COLUMNA DERECHA: EL POEMA */}

            <div className="collective-right">

                <div className="poem-heading">
                    <span>OBJETOS ENCONTRADOS EN UN CUBO DE BASURA</span>
                    <span>{verses.length} {verses.length === 1 ? 'VERSO' : 'VERSOS'}</span>
                </div>

                <div className="collective-poem">

                    {loading && (
                        <p className="empty-poem">Cargando poema...</p>
                    )}

                    {!loading && verses.length === 0 && (
                        <p className="empty-poem">
                            El poema espera sus primeras palabras.
                        </p>
                    )}

                {verses.map(item => (
                    <div className="collective-verse" key={item.id}>
                        <p>{item.content}</p>
                    </div>
                ))}

                </div>

                <div className="poem-footer">
                    UNA OBRA EN CONSTRUCCIÓN · MUCHAS VOCES
                </div>

            </div>

        </section>
    )
}
