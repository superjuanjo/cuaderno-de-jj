const EDITORIAL_URL =
    'https://www.editoriallotoazul.com/libro/cuando-fuimos-dioses_202573/'

const COVER_URL =
    'https://www.editoriallotoazul.com/media/lotoerizo/images/edition-197780.jpg'

function LibroPage() {
    return (
        <div className="book-page">

            {/* PRESENTACIÓN */}

            <section className="book-hero">

                <div className="book-cover">
                    <img
                        src={COVER_URL}
                        alt="Portada de Cuando fuimos Dioses"
                    />
                </div>

                <div className="book-intro">

                    <span className="eyebrow">
                        UNA NOVELA · JUAN JOSÉ GIL MÉNDEZ
                    </span>

                    <h1>Cuando fuimos Dioses<span>.</span></h1>

                    <p className="book-subtitle">
                        Un nuevo lenguaje. Un mundo por construir.
                        La comunicación, el control. Y una visión
                        que lo cambió todo.
                    </p>

                    <p>
                        Una novela sobre programadores, tecnología,
                        ideales y una generación que creyó que podía
                        construir un mundo nuevo.
                    </p>

                    <p>
                        Londres, los años noventa, la geometría,
                        el cambio de milenio y la frontera entre
                        la utopía y la distopía.
                    </p>

                    <a
                        href={EDITORIAL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dark-button book-buy-button"
                    >
                        Comprar el libro →
                    </a>

                    <span className="book-buy-note">
                        Edición en papel · Editorial Loto Azul
                    </span>

                </div>
            </section>

            {/* FRASE DESTACADA */}

            <section className="book-quote">

                <span className="eyebrow">UNA FRASE DE LA NOVELA</span>

                <blockquote>
                -	El futuro está en el espacio… — seguía Elon — Mucho antes de colonizar Marte tengo planes 
                de aterrizar en asteroides para minar toda la riqueza que hay ahí… Trillones de toneladas de metales preciosos, 
                tierras raras, y cosas que son muy difíciles o imposibles de conseguir aquí en la tierra.
                </blockquote>
                <blockquote>
                La gente se arremolinaba a nuestro alrededor y escuchaba embobada todas esas historias que sonaban a ciencia ficción, 
                y sí, el tío era un apasionado de su idea, y tenía argumentos para dejar sin palabras a casi cualquiera, 
                pero a mí me pareció sencillamente un capullo integral, alguien para quien estaba claro que el fin justificaba los medios,
                una persona peligrosa si tuviera acceso a algún tipo de poder o influencia en el mundo.
                </blockquote>

                <span className="book-quote-author">
                    CUANDO FUIMOS DIOSES
                </span>

            </section>

            {/* SOBRE LA NOVELA */}

            <section className="book-section">

                <span className="eyebrow">EL LIBRO</span>

                <h2>Una historia sobre el poder de las ideas (y la geometría).</h2>

                <div className="book-section-content">
                    <p>
                        Acompaña a la generación que creó el mundo en el que habitas ahora
                    </p>
                    <p>
                        Pero cuidado!
                    </p>
                    <p>
                        Está prohibida la entrada a todo aquel que no sepa geometria!
                    </p>
                </div>

            </section>

            {/* FRAGMENTO */}

            <section className="book-excerpt">

                <span className="eyebrow">EL COMIENZO</span>

                <h2>Asomarse a la historia.</h2>

                <div className="book-excerpt-text">
                    <p>
                        Estoy sentado frente a mi ordenador…
                        Como casi siempre desde hace ya cuarenta años…
                        Pero esta vez es diferente. Esta vez estoy a punto de cambiar para siempre la manera en que la humanidad habrá de comunicarse a partir de ahora.
                        A mi orgullo de programador le gustaría pensar que soy el único responsable de lo que muchos considerarán el mayor ataque terrorista de la historia, y otros la guillotina implacable para aquellos que, con su poder de Dioses, jugaron a crear grupos de personas, enfrentarlos, y desde sus torres de marfil, reír mientras el mundo ardía y ellos se repartían las cenizas. 
                        Pero no hubiera podido hacer esto solo. Fruto de mi progresiva desvinculación del mundo, fui haciéndome cada vez más asiduo a canales alternativos, clandestinos, marginales... En particular a uno que se hacía llamar “Los Guardianes del Código”.
                        Eran estos, un grupo de programadores inadaptados para el mundo real, que soñaban con un mundo imaginario de ideas puras traducibles al lenguaje informático, al que se podía acceder mediante la intuición.
                    </p>


                </div>

                <span className="book-excerpt-signature">
                    — CUANDO FUIMOS DIOSES
                </span>

            </section>

            {/* EL AUTOR */}



            {/* COMPRA FINAL */}

            <section className="book-final">

                <h2>La historia continúa en sus páginas.</h2>

                <p>
                    Si te apetece descubrirla, puedes conseguir
                    tu ejemplar a través de la editorial.
                </p>

                <a
                    href={EDITORIAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dark-button"
                >
                    Conseguir Cuando fuimos Dioses →
                </a>

            </section>

        </div>
    )
}

export default LibroPage