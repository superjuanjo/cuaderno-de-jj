import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { supabase } from './lib/supabase'
import './App.css'

type RankingEntry = {
    pseudonym: string
    score: number
}

type GameAnswer = {
    id: string
    answer_text: string
}

type GameQuestion = {
    insult_id: string
    insult_text: string
    answers: GameAnswer[]
}

type GameState = {
    sessionId: string
    score: number
    lives: number
    question: GameQuestion
}

function playInsultatorSound(type: 'correct' | 'wrong' | 'qualified' | 'notQualified') {
    const audio = new AudioContext()

    const sounds: Record<string, number[]> = {
        correct: [660, 880],
        wrong: [330, 220],
        qualified: [523, 659, 784, 1047],
        notQualified: [392, 330, 262]
    }

    const notes = sounds[type]
    const duration = type === 'qualified' ? 0.18 : 0.13

    notes.forEach((frequency, index) => {
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        const start = audio.currentTime + index * duration

        oscillator.type = 'square'
        oscillator.frequency.value = frequency

        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.linearRampToValueAtTime(0.12, start + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

        oscillator.connect(gain)
        gain.connect(audio.destination)

        oscillator.start(start)
        oscillator.stop(start + duration)

        if (index === notes.length - 1) {
            oscillator.onended = () => {
                audio.close()
            }
        }
    })
}

export default function InsultatorPage() {
    const navigate = useNavigate()

    const [showExitModal, setShowExitModal] = useState(false)

    const [pendingExit, setPendingExit] = useState<
        | { type: 'navigation'; destination: string }
        | { type: 'start-game' }
        | { type: 'start-proposal' }
        | null
    >(null)

    const [ranking, setRanking] = useState<RankingEntry[]>([])
    const [loadingRanking, setLoadingRanking] = useState(true)

    const [game, setGame] = useState<GameState | null>(null)
    const [gameFinished, setGameFinished] = useState(false)
    const [gameLoading, setGameLoading] = useState(false)
    const [feedback, setFeedback] = useState('')
    const [gameError, setGameError] = useState('')

    const [showPseudonymModal, setShowPseudonymModal] = useState(false)
    const [pseudonym, setPseudonym] = useState('')
    const [registrationError, setRegistrationError] = useState('')
    const [registered, setRegistered] = useState(false)
    const [qualified, setQualified] = useState(false)

    const [proposalInsult, setProposalInsult] = useState('')
    const [proposalAnswers, setProposalAnswers] = useState(['', '', ''])
    const [correctAnswer, setCorrectAnswer] = useState('0')
    const [proposalAuthor, setProposalAuthor] = useState('')
    const [proposalMessage, setProposalMessage] = useState('')
    const [proposalError, setProposalError] = useState('')
    const [proposalLoading, setProposalLoading] = useState(false)

const proposalDirty =
    proposalInsult.trim() !== '' ||
    proposalAnswers.some(answer => answer.trim() !== '') ||
    proposalAuthor.trim() !== ''

const activeGame =
    game !== null && (!gameFinished || showPseudonymModal)

const needsNavigationConfirmation = activeGame || proposalDirty

function requestStartGame() {
    if (proposalDirty) {
        setPendingExit({ type: 'start-game' })
        setShowExitModal(true)
        return
    }

    startGame()
}

function requestStartProposal() {
    if (activeGame) {
        setPendingExit({ type: 'start-proposal' })
        setShowExitModal(true)
        return
    }

    resetGame()
}

useEffect(() => {
    function handleInternalLink(event: MouseEvent) {
        if (!needsNavigationConfirmation) return

        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) return

        const target = event.target
        if (!(target instanceof Element)) return

        const link = target.closest('a[href]') as HTMLAnchorElement | null

        if (!link || link.target === '_blank' || link.hasAttribute('download')) {
            return
        }

        const destination = new URL(link.href, window.location.href)

        if (destination.origin !== window.location.origin) return

        const nextPath =
            destination.pathname + destination.search + destination.hash

        const currentPath =
            window.location.pathname + window.location.search + window.location.hash

        if (nextPath === currentPath) return

        event.preventDefault()
        event.stopPropagation()

        setPendingExit({
            type: 'navigation',
            destination: nextPath
        })
        setShowExitModal(true)
    }

    document.addEventListener('click', handleInternalLink, true)

    return () => {
        document.removeEventListener('click', handleInternalLink, true)
    }
}, [needsNavigationConfirmation])

    useEffect(() => {
        loadRanking()
    }, [])

    async function loadRanking() {
        const { data, error } = await supabase
            .from('games')
            .select(`
                score,
                player_id,
                players (
                    pseudonym
                )
            `)
            .not('player_id', 'is', null)
            .order('score', { ascending: false })
            .order('created_at', { ascending: true })
            .limit(5)

        if (error) {
            console.error('ERROR RANKING:', error)
            setLoadingRanking(false)
            return
        }

        const entries: RankingEntry[] = (data || []).map((entry: any) => ({
            pseudonym: entry.players.pseudonym,
            score: entry.score
        }))

        setRanking(entries)
        setLoadingRanking(false)
    }

    async function startGame() {
        setGameLoading(true)
        setGameError('')
        setFeedback('')
        setGameFinished(false)
        setShowPseudonymModal(false)
        setPseudonym('')
        setRegistrationError('')
        setRegistered(false)
        setQualified(false)
        setGame(null)

        const { data, error } = await supabase.rpc('start_game')

        if (error) {
            console.error('ERROR START GAME:', error)
            setGameError('No se ha podido iniciar la partida. Inténtalo de nuevo.')
            setGameLoading(false)
            return
        }

        setGame({
            sessionId: data.session_id,
            score: data.score,
            lives: data.lives,
            question: {
                insult_id: data.insult_id,
                insult_text: data.insult_text,
                answers: data.answers
            }
        })

        setGameLoading(false)
    }

    async function answerQuestion(answerId: string) {
        if (!game || gameLoading) {
            return
        }

        setGameLoading(true)
        setFeedback('')
        setGameError('')

        const { data, error } = await supabase.rpc('answer_insult', {
            p_session_id: game.sessionId,
            p_answer_id: answerId
        })

        if (error) {
            console.error(
                'ERROR ANSWER:',
                error.message,
                error.details,
                error.hint,
                error.code
            )

            setGameError('No se ha podido registrar tu respuesta. Inténtalo de nuevo.')
            setGameLoading(false)
            return
        }

        setGame({
            ...game,
            score: data.score,
            lives: data.lives,
            question: data.next_insult
                ? {
                    insult_id: data.next_insult.insult_id,
                    insult_text: data.next_insult.insult_text,
                    answers: data.next_insult.answers
                }
                : game.question
        })

        setFeedback(
            data.correct
                ? '¡Respuesta correcta! Un punto para ti.'
                : '¡Respuesta incorrecta! Has perdido una vida.'
        )

        playInsultatorSound(data.correct ? 'correct' : 'wrong')

        if (data.finished) {
            setGameFinished(true)

            const { data: qualification, error: qualificationError } =
                await supabase.rpc('check_ranking_qualification', {
                    p_session_id: game.sessionId
                })

            if (qualificationError) {
                console.error('ERROR COMPROBANDO RANKING:', qualificationError)
                setGameError('No se ha podido comprobar tu posición en el ranking.')
            } else if (qualification.qualifies) {
                setQualified(true)
                setShowPseudonymModal(true)
                playInsultatorSound('qualified')
            } else {
                playInsultatorSound('notQualified')
            }

            await loadRanking()
        }

        setGameLoading(false)
    }

    async function registerPlayer(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!game || !pseudonym.trim() || gameLoading) {
            return
        }

        setGameLoading(true)
        setRegistrationError('')

        const { error } = await supabase.rpc('register_ranking_player', {
            p_session_id: game.sessionId,
            p_pseudonym: pseudonym.trim()
        })

        if (error) {
            console.error('ERROR REGISTRANDO JUGADOR:', error)

            setRegistrationError(
                error.message.includes('ya no está entre')
                    ? 'Lo sentimos, tu puntuación ya no está entre las cinco mejores.'
                    : 'No se ha podido registrar tu seudónimo. Inténtalo de nuevo.'
            )

            setGameLoading(false)
            return
        }

        setRegistered(true)
        setShowPseudonymModal(false)
        setFeedback('¡Enhorabuena! Has entrado en el Salón de la infamia.')

        await loadRanking()

        setGameLoading(false)
    }

    async function submitDuelProposal(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        setProposalError('')
        setProposalMessage('')

        if (!proposalInsult.trim()) {
            setProposalError('Debes escribir un insulto.')
            return
        }

        if (proposalAnswers.some(answer => !answer.trim())) {
            setProposalError('Debes completar las tres respuestas.')
            return
        }

        setProposalLoading(true)

        const answers = proposalAnswers.map((answer, index) => ({
            answer_text: answer.trim(),
            is_correct: index === Number(correctAnswer)
        }))

        const { error } = await supabase
            .from('duel_proposals')
            .insert({
                insult_text: proposalInsult.trim(),
                author: proposalAuthor.trim() || null,
                answers
            })

        if (error) {
            console.error('ERROR ENVIANDO PROPUESTA:', error)
            setProposalError('No se ha podido enviar la propuesta. Inténtalo de nuevo.')
            setProposalLoading(false)
            return
        }

        setProposalInsult('')
        setProposalAnswers(['', '', ''])
        setCorrectAnswer('0')
        setProposalAuthor('')
        setProposalMessage('¡Propuesta enviada! Gracias por contribuir al Insultator.')
        setProposalLoading(false)
    }

    function resetGame() {
        setGame(null)
        setGameFinished(false)
        setFeedback('')
        setGameError('')
        setShowPseudonymModal(false)
        setPseudonym('')
        setRegistrationError('')
        setRegistered(false)
        setQualified(false)
    }

    function confirmExit() {
        const action = pendingExit

        setShowExitModal(false)
        setPendingExit(null)

        if (!action) return

        if (action.type === 'navigation') {
            resetGame()

            setProposalInsult('')
            setProposalAnswers(['', '', ''])
            setCorrectAnswer('0')
            setProposalAuthor('')
            setProposalMessage('')
            setProposalError('')

            navigate(action.destination)
            return
        }

        if (action.type === 'start-game') {
            setProposalInsult('')
            setProposalAnswers(['', '', ''])
            setCorrectAnswer('0')
            setProposalAuthor('')
            setProposalMessage('')
            setProposalError('')

            startGame()
            return
        }

        if (action.type === 'start-proposal') {
            resetGame()
        }
    }

    return (
        <div className="page-content insultator-page">

            <header className="insultator-header">
                <p className="insultator-kicker">
                    03 — BATALLAS DIALECTICAS
                </p>

                <h1>Insultator</h1>

                <div className="insultator-intro">
                    Una pequeña reivindicación del insulto
                    ingenioso, la ofensa elaborada y la
                    mala educación cultivada.
                </div>
            </header>

            <div className="insultator-layout">

                <section className="insultator-left">

                    <h2>El arte de ofender</h2>

                    <p>
                        Hubo un tiempo en que para llamar imbécil
                        a alguien no bastaba con decirle imbécil.
                        Había que demostrar cierta cultura,
                        imaginación y dominio del lenguaje.
                    </p>

                    <p>
                        Inspirados tanto con el siglo de oro español 
                        como con el videojuego Monkey Island!
                        presentamos este juego donde puedes aprender
                        a defenderte de cualquier ataque dialectico
                        elaborado, a la par que conseguir el libro
                        Cuando fuimos dioses.                        
                    </p>


                    <p>Practica insultos!</p>
                    <p>Pelea en batallas dialecticas legendarias!</p>
                    <p>Conviertete en Maestro reconocido y temido por todos!</p>
                    <p>Consigue el libro Cuando fuimos dioses!</p>

                </section>

                <section className="insultator-right">

                    <div className="insultator-action">
                        <p className="insultator-action-number">01</p>

                        <h2>Practicar insultos</h2>

                        {!game && !gameFinished && (
                            <>
                                <p>
                                    Entra en la arena. Escucha el insulto.
                                    Encuentra la respuesta adecuada.
                                    Y procura no quedarte sin vidas.
                                </p>

                                <button
                                    type="button"
                                    className="insultator-button"
                                    onClick={requestStartGame}
                                    disabled={gameLoading}
                                >
                                    {gameLoading ? 'Preparando...' : 'Entrar en combate'}
                                </button>
                            </>
                        )}

                        {game && (
                            <div className="insultator-game">

                                <div className="insultator-game-status">
                                    <div>Jugador: Anónimo</div>
                                    <div>Puntos: {game.score}</div>
                                    <div>Vidas: {'♥ '.repeat(game.lives)}</div>
                                </div>

                                {!gameFinished && (
                                    <>
                                        <p className="insultator-game-insult">
                                            {game.question.insult_text}
                                        </p>

                                        <div className="insultator-game-answers">
                                            {game.question.answers.map((answer) => (
                                                <button
                                                    key={answer.id}
                                                    className="insultator-button"
                                                    onClick={() => answerQuestion(answer.id)}
                                                    disabled={gameLoading}
                                                >
                                                    {answer.answer_text}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {feedback && (
                                    <p className="insultator-game-feedback">
                                        {feedback}
                                    </p>
                                )}

                                {gameFinished && (
                                    <>
                                        <h3>Fin de la partida</h3>

                                        <p>
                                            Has conseguido {game.score} puntos.
                                        </p>

                                        {qualified && !registered && (
                                            <p>
                                                ¡Tu puntuación está entre las cinco mejores!
                                                Introduce tu seudónimo para aparecer en el ranking.
                                            </p>
                                        )}

                                        {!qualified && (
                                            <p>
                                                Esta vez no has conseguido entrar en el
                                                Salón de la infamia. ¡Otra vez será!
                                            </p>
                                        )}

                                        {registered && (
                                            <p>
                                                Tu puntuación ya forma parte del ranking.
                                            </p>
                                        )}

                                        <button
                                            className="insultator-button"
                                            onClick={resetGame}
                                        >
                                            Volver a jugar
                                        </button>
                                    </>
                                )}

                            </div>
                        )}

                        {gameError && (
                            <p className="insultator-game-error">
                                {gameError}
                            </p>
                        )}
                    </div>

                    <div className="insultator-action">
                        <p className="insultator-action-number">02</p>

                        <h2>Proponer un duelo</h2>

                        <p>
                            ¿Conoces una réplica memorable?
                            ¿Has descubierto un insulto digno
                            de pasar a la historia?
                        </p>

                        {activeGame ? (
                            <button
                                type="button"
                                className="insultator-button"
                                onClick={requestStartProposal}
                            >
                                Abandonar la partida y proponer un duelo
                            </button>
                        ) : (                        

                        <form onSubmit={submitDuelProposal} className="insultator-proposal-form">

                            <label>El insulto</label>
                            <textarea
                                value={proposalInsult}
                                onChange={(event) => setProposalInsult(event.target.value)}
                                placeholder="Escribe aquí el insulto..."
                                maxLength={300}
                                required
                                rows={3}
                            />

                            <p><strong>Las tres posibles respuestas</strong></p>

                            {proposalAnswers.map((answer, index) => (
                                <div key={index} className="insultator-proposal-answer">

                                    <input
                                        type="radio"
                                        name="correctAnswer"
                                        value={String(index)}
                                        checked={correctAnswer === String(index)}
                                        onChange={(event) => setCorrectAnswer(event.target.value)}
                                    />

                                    <input
                                        type="text"
                                        value={answer}
                                        onChange={(event) => {
                                            const updatedAnswers = [...proposalAnswers]
                                            updatedAnswers[index] = event.target.value
                                            setProposalAnswers(updatedAnswers)
                                        }}
                                        placeholder={`Respuesta ${index + 1}`}
                                        maxLength={300}
                                        required
                                    />

                                    <span>Correcta</span>

                                </div>
                            ))}

                            <label>Tu seudónimo (opcional)</label>
                            <input
                                type="text"
                                value={proposalAuthor}
                                onChange={(event) => setProposalAuthor(event.target.value)}
                                placeholder="¿Cómo quieres aparecer?"
                                maxLength={30}
                            />

                            {proposalError && (
                                <p className="insultator-game-error">{proposalError}</p>
                            )}

                            {proposalMessage && (
                                <p className="insultator-game-feedback">{proposalMessage}</p>
                            )}

                            <button
                                type="submit"
                                className="insultator-button"
                                disabled={proposalLoading}
                            >
                                {proposalLoading ? 'Enviando...' : 'Enviar propuesta'}
                            </button>

                        </form>

                        )}
                    </div>

                </section>

                <section className="insultator-ranking">

                    <h2>Los mejores</h2>

                    <p className="insultator-ranking-subtitle">
                        Salón de la infamia
                    </p>

                    <div className="insultator-ranking-list">

                        {loadingRanking && (
                            <p>Cargando clasificación...</p>
                        )}

                        {!loadingRanking && ranking.length === 0 && (
                            <p>Todavía no hay resultados.</p>
                        )}

                        {!loadingRanking && ranking.map((player, index) => (
                            <div
                                className="insultator-ranking-item"
                                key={`${player.pseudonym}-${index}`}
                            >
                                <span className="ranking-position">
                                    {String(index + 1).padStart(2, '0')}
                                </span>

                                <span className="ranking-name">
                                    {player.pseudonym}
                                </span>

                                <span className="ranking-score">
                                    {player.score}
                                </span>
                            </div>
                        ))}

                    </div>

                </section>

            </div>

            {/* Modal para registrar el seudónimo */}
            {showPseudonymModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.65)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 1000,
                        padding: '20px'
                    }}
                >
                    <div
                        style={{
                            background: '#f8f5ee',
                            color: '#24211d',
                            padding: '40px',
                            width: '100%',
                            maxWidth: '440px',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
                        }}
                    >
                        <p className="insultator-kicker">
                            SALÓN DE LA INFAMIA
                        </p>

                        <h2>¡Has conseguido entrar!</h2>

                        <p>
                            Tu puntuación de {game?.score} puntos está entre
                            las cinco mejores. Elige un seudónimo para
                            inscribir tu nombre en la historia.
                        </p>

                        <form onSubmit={registerPlayer}>
                            <input
                                type="text"
                                value={pseudonym}
                                onChange={(event) => setPseudonym(event.target.value)}
                                placeholder="Tu seudónimo"
                                maxLength={30}
                                required
                                autoFocus
                            />

                            {registrationError && (
                                <p className="insultator-game-error">
                                    {registrationError}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="insultator-button"
                                disabled={gameLoading || !pseudonym.trim()}
                            >
                                {gameLoading ? 'Registrando...' : 'Inscribir mi nombre'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal para confirmar la salida */}
            {showExitModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.75)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 1100,
                        padding: '20px'
                    }}
                >
                    <div
                        style={{
                            background: '#f8f5ee',
                            color: '#24211d',
                            padding: '40px',
                            width: '100%',
                            maxWidth: '440px',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
                        }}
                    >
                        <p className="insultator-kicker">
                            INSULTATOR
                        </p>

                        <h2>¿Seguro que quieres salir?</h2>

                        <p>
                            {pendingExit?.type === 'start-game'
                                ? 'Tienes una propuesta sin enviar. Si continúas, perderás el insulto y las respuestas que has escrito.'
                                : pendingExit?.type === 'start-proposal'
                                    ? 'Tienes una partida en marcha. Si continúas, perderás el progreso conseguido.'
                                    : activeGame
                                        ? 'Tienes una partida en marcha. Si sales, perderás el progreso conseguido.'
                                        : 'Tienes una propuesta sin enviar. Si sales, perderás el insulto y las respuestas que has escrito.'}
                        </p>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="insultator-button"
                                onClick={() => {
                                    setShowExitModal(false)
                                    setPendingExit(null)
                                }}
                            >
                                Seguir aquí
                            </button>

                            <button
                                type="button"
                                className="insultator-button"
                                onClick={confirmExit}
                            >
                                Abandonar
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}