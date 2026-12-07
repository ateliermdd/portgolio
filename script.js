document.addEventListener('DOMContentLoaded', () => {
    const preloader = document.getElementById('preloader');

    // --- Curseur directionnel : état + utilitaires ---
    // Déclarés ici (portée commune) car utilisés à la fois par initPage() (survol/clic
    // sur le strip) et par le gestionnaire de clic de l'overlay projet, plus bas, qui
    // navigue lui aussi via ce curseur directionnel.
    const navCursor = document.getElementById('nav-cursor');
    let navCursorLockUntil = 0;

    function flashNavCursor(symbol) {
        if (!navCursor) return;
        navCursor.textContent = symbol;
        navCursor.classList.remove('nav-cursor-confirm');
        void navCursor.offsetWidth; // relance l'animation CSS
        navCursor.classList.add('nav-cursor-confirm');
        navCursorLockUntil = performance.now() + 260;
    }

    function getGalleryJumpDistance(el) {
        const item = el ? el.querySelector('.project-gallery-img') : null;
        if (item) {
            const rect = item.getBoundingClientRect();
            return rect.width * 2.2 + 16; // ~2-3 images
        }
        return window.innerWidth * 0.45;
    }

    // Check if the preloader has already been shown in this session
    if (sessionStorage.getItem('preloaderShown')) {
        if (preloader) {
            preloader.remove(); // Remove it immediately
        }
        initPage(); // Initialize the page directly
    } else if (preloader) {
        // First visit in this session, show the preloader
        document.body.classList.add('preloading');
        const preloaderImg = preloader.querySelector('.preloader-img');

        const FADE_IN_MS = 1000;
        const HOLD_MS = 2800;
        const FADE_OUT_MS = 1200;

        // Fondu d'entrée du logo depuis le blanc (le fond, lui, est opaque dès le départ et masque
        // le site ; léger différé pour garantir que le navigateur peint bien l'état initial
        // opacity:0 avant de démarrer la transition vers 1)
        setTimeout(() => {
            if (preloaderImg) preloaderImg.classList.add('preloader-visible');
        }, 20);

        // Fondu de sortie en transparence (fond + logo ensemble) pour laisser apparaître le site
        // progressivement en dessous
        let preloaderTimer = null;
        let preloaderExitStarted = false;
        const exitPreloader = () => {
            // Une seule sortie possible (clic OU fin du décompte), sinon le site s'initialiserait deux fois
            if (preloaderExitStarted) return;
            preloaderExitStarted = true;
            clearTimeout(preloaderTimer);
            preloader.classList.add('preloader-fade-out');

            setTimeout(() => {
                preloader.remove();
                document.body.classList.remove('preloading');
                initPage();
            }, FADE_OUT_MS);
        };

        // Reste affiché le temps du chargement/de l'intro, puis sort automatiquement
        preloaderTimer = setTimeout(exitPreloader, FADE_IN_MS + HOLD_MS);

        // Un clic (ou un toucher sur mobile) quitte l'intro sans attendre la fin du décompte
        preloader.addEventListener('click', exitPreloader);

        // Set the flag in sessionStorage so it doesn't show again
        sessionStorage.setItem('preloaderShown', 'true');
    } else {
        // Fallback if there is no preloader on the page (like info.html)
        sessionStorage.setItem('preloaderShown', 'true');
        initPage();
    }

    /**
     * Initialise les fonctionnalités de la page (curseur, survol, etc.)
     * C'est votre code original.
     */
    function initPage() {
        const cursor = document.querySelector('.cursor-follower');
        const navItems = document.querySelectorAll('.nav-item');
        let isNavHover = false;

        function getStripJumpDistance() {
            const item = strip ? strip.querySelector('.project-item') : null;
            if (item) {
                const rect = item.getBoundingClientRect();
                return rect.width * 2.5 + 20; // ~2-3 vignettes
            }
            return window.innerWidth * 0.35;
        }

       if (window.matchMedia("(pointer: fine)").matches) {
    // Les écritures DOM (transform du curseur, classe sur body) sont regroupées via
    // requestAnimationFrame : sur un mousemove brut (potentiellement bien plus fréquent
    // que l'affichage, notamment en glissant le strip), cela évite de solliciter le thread
    // principal à chaque événement et de faire concurrence au rendu de la bande texte
    // (mix-blend-mode), qui pouvait alors sauter une frame et sembler se couper.
    let pendingMouseEvent = null;
    let mouseFrameScheduled = false;

    function applyMouseFrame() {
        mouseFrameScheduled = false;
        const e = pendingMouseEvent;
        if (!e) return;

        let transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;

        if (isNavHover) transform += ' scale(1.5)';

        if (cursor) {
            cursor.style.transform = transform;
        }

        /* Curseur directionnel indépendant : Desktop, index + projet ouvert uniquement */
        const isDesktop = window.innerWidth >= 1025;
        const isIndex = !document.body.classList.contains('is-gallery') &&
                        !document.body.classList.contains('is-info');
        const isContactOpen = document.body.classList.contains('overlay-open');

        if (navCursor && isDesktop && isIndex && !isContactOpen) {
            navCursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
            if (performance.now() > navCursorLockUntil) {
                navCursor.textContent = e.clientX < window.innerWidth / 2 ? '←' : '→';
            }
            document.body.classList.add('nav-cursor-active');
        } else {
            document.body.classList.remove('nav-cursor-active');
        }
    }

    document.addEventListener('mousemove', (e) => {
        pendingMouseEvent = e;
        if (!mouseFrameScheduled) {
            mouseFrameScheduled = true;
            requestAnimationFrame(applyMouseFrame);
        }
    });
}

        // Délégation pour le survol des projets (gère aussi les clones)
      document.addEventListener('mouseover', (e) => {
    const item = e.target.closest('.project-item');

    if (item && cursor) {

        const isDesktop = window.innerWidth >= 1025;
        const isIndex = !document.body.classList.contains('is-gallery') &&
                        !document.body.classList.contains('is-info');

        if (isDesktop && isIndex) {
            return;
        }

        cursor.textContent = item.getAttribute('data-title');
        cursor.classList.add('active');
    }
});
       document.addEventListener('mouseout', (e) => {
    const item = e.target.closest('.project-item');

    if (item && cursor) {

        const isDesktop = window.innerWidth >= 1025;
        const isIndex = !document.body.classList.contains('is-gallery') &&
                        !document.body.classList.contains('is-info');

        if (isDesktop && isIndex) {
            return;
        }

        cursor.textContent = '';
        cursor.classList.remove('active');
    }
});
        // Initialisation de la bande de projets (infinie et en boucle continue)
        const strip = document.querySelector('.project-strip');
        const track = document.querySelector('.project-track');
        if (strip && track) {
            const items = Array.from(track.children);
            
            // 1. Duplication pour assurer la continuité du scroll (Set 3 à la fin)
            items.forEach(item => track.appendChild(item.cloneNode(true)));
            
            // 2. Duplication pour le Set 1 (au début) - dans l'ordre inverse pour conserver l'ordre correct
            for (let i = items.length - 1; i >= 0; i--) {
                track.insertBefore(items[i].cloneNode(true), track.firstChild);
            }

            // Mobile (≤768px, même seuil que le CSS) : bande verticale ; au-delà : bande horizontale.
            // Toute la logique de défilement passe par ces fonctions pour agir sur le bon axe.
            const verticalQuery = window.matchMedia('(max-width: 768px)');
            const isVertical = () => verticalQuery.matches;
            const getScrollPos = () => (isVertical() ? strip.scrollTop : strip.scrollLeft);
            const setScrollPos = (value) => {
                if (isVertical()) strip.scrollTop = value;
                else strip.scrollLeft = value;
            };
            const getSetLength = () => (isVertical() ? track.scrollHeight : track.scrollWidth) / 3;
            const getMaxScroll = () => (isVertical()
                ? strip.scrollHeight - strip.clientHeight
                : strip.scrollWidth - strip.clientWidth);

            // Longueur d'une seule série de projets (largeur ou hauteur selon l'axe)
            let originalLength = 0;
            let wasVertical = isVertical();
            const goToMiddleSet = () => {
                originalLength = getSetLength();
                if (originalLength > 0) {
                    // Se positionner au début du Set 2 (le set du milieu)
                    setScrollPos(originalLength);
                }
            };
            goToMiddleSet();

            // Au redimensionnement, on ne repositionne que si la bande change d'orientation (ex. rotation
            // du téléphone) ou de longueur : sur iPhone, la barre de Safari qui s'affiche ou se masque
            // déclenche des "resize" qui ne doivent pas faire sauter le défilement
            window.addEventListener('resize', () => {
                const axisChanged = isVertical() !== wasVertical;
                if (axisChanged) {
                    wasVertical = isVertical();
                    strip.scrollLeft = 0;
                    strip.scrollTop = 0;
                }
                if (axisChanged || Math.abs(getSetLength() - originalLength) > 1) {
                    goToMiddleSet();
                }
            });

            // 3. Gestion du rebouclage infini lors du scroll (conserve l'utilisateur dans le Set 2)
            // Le seuil se base sur les bornes natives réelles du scroll (0 et la position maximale)
            // plutôt que sur de simples multiples de originalLength : quand le viewport est grand,
            // ces multiples peuvent dépasser la limite de scroll réelle et devenir inatteignables,
            // ce qui bloquait le rebouclage. La marge de 1px absorbe les positions décimales.
            strip.addEventListener('scroll', () => {
                if (originalLength <= 0) return;
                const position = getScrollPos();
                if (position >= getMaxScroll() - 1) {
                    setScrollPos(position - originalLength);
                } else if (position <= 0) {
                    setScrollPos(position + originalLength);
                }
            });

            // 4. Interaction de drag (glissement) manuel (clic gauche)
            let isDown = false;
            let startPoint;
            const getPointer = (e) => (isVertical() ? e.pageY : e.pageX);
            let totalWalk = 0;
            let isDragging = false;
            let isUserInteracting = false;
            let interactionTimeout;

            const handleUserInteraction = () => {
                isUserInteracting = true;
                clearTimeout(interactionTimeout);
                interactionTimeout = setTimeout(() => {
                    isUserInteracting = false;
                }, 2000); // Reprend l'auto-scroll 2s après la fin des interactions
            };

            strip.addEventListener('dragstart', (e) => {
                e.preventDefault();
            });

            strip.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return; // Clic gauche uniquement
                isDown = true;
                isDragging = false;
                startPoint = getPointer(e);
                totalWalk = 0;
                handleUserInteraction();
            });

            strip.addEventListener('mouseleave', () => {
                isDown = false;
            });

            strip.addEventListener('mouseup', () => {
                isDown = false;
            });

            strip.addEventListener('mousemove', (e) => {
                if (!isDown) return;
                e.preventDefault();
                const point = getPointer(e);
                const delta = (point - startPoint) * 1.5;
                startPoint = point;
                totalWalk += Math.abs(delta);
                if (totalWalk > 10) {
                    isDragging = true;
                }
                setScrollPos(getScrollPos() - delta);
                handleUserInteraction();
            });

            // Empêche le clic d'ouvrir le projet en fin de drag
            strip.addEventListener('click', (e) => {
                if (isDragging) {
                    e.preventDefault();
                    e.stopPropagation();
                    isDragging = false;
                }
            }, true); // Phase de capture indispensable

            // 5. Support du scroll vertical de la souris pour naviguer horizontalement
            // (en bande verticale, le défilement natif suffit : on suspend seulement l'auto-scroll)
            strip.addEventListener('wheel', (e) => {
                if (isVertical()) {
                    handleUserInteraction();
                    return;
                }
                if (e.deltaY !== 0 && e.deltaX === 0) {
                    e.preventDefault();
                    strip.scrollLeft += e.deltaY;
                    handleUserInteraction();
                }
            }, { passive: false });

            // 6. Gestion du Touch pour suspendre l'auto-scroll mobile lors du scroll manuel tactile
            strip.addEventListener('touchstart', handleUserInteraction, { passive: true });
            strip.addEventListener('touchmove', handleUserInteraction, { passive: true });

            // 7. Auto-scroll (actif uniquement sur Mobile, donc en vertical)
            // La vitesse est exprimée en pixels par seconde : elle ne dépend pas du rafraîchissement de
            // l'écran. La distance est cumulée puis appliquée par pixels entiers, car un navigateur peut
            // arrondir les positions de scroll décimales.
            const AUTO_SCROLL_SPEED = 50; // px/seconde (une vignette de 180px en 3,6s). Plus petit = plus lent
            let lastFrameTime = null;
            let pendingDistance = 0;
            const autoScroll = (time) => {
                // Plafond de 100ms : évite un saut quand on revient sur l'onglet
                const elapsed = lastFrameTime === null ? 0 : Math.min(time - lastFrameTime, 100);
                lastFrameTime = time;
                if (isVertical() && !isDown && !isUserInteracting) {
                    pendingDistance += AUTO_SCROLL_SPEED * elapsed / 1000;
                    const step = Math.floor(pendingDistance);
                    if (step >= 1) {
                        pendingDistance -= step;
                        setScrollPos(getScrollPos() + step);
                    }
                }
                requestAnimationFrame(autoScroll);
            };
            requestAnimationFrame(autoScroll);
        }

        if (strip) {
            strip.addEventListener('mouseenter', () => {
                if (cursor) cursor.classList.add('project-hover');
            });

            strip.addEventListener('mouseleave', () => {
                if (cursor) cursor.classList.remove('project-hover');
            });
        }

        // --- Légende des projets (Desktop) ---
        // Affiche la légende (data-caption) de la vignette survolée, toujours au même emplacement.
        const projectCaption = document.getElementById('project-caption');
        if (projectCaption && strip) {
            if (document.fonts) document.fonts.load('12px gaisyr'); // typo prête dès le premier survol

            let pointer = null; // position de la souris tant qu'elle est sur la bande

            const showCaptionFor = (element) => {
                const item = element ? element.closest('.project-item') : null;
                const text = item ? item.dataset.caption : '';
                if (text) projectCaption.textContent = text; // le texte reste en place pendant le fondu de sortie
                projectCaption.classList.toggle('visible', Boolean(text));
            };

            strip.addEventListener('mouseover', (e) => showCaptionFor(e.target));
            strip.addEventListener('mousemove', (e) => {
                pointer = { x: e.clientX, y: e.clientY };
            });
            strip.addEventListener('mouseleave', () => {
                pointer = null;
                showCaptionFor(null);
            });
            // Quand la bande défile sous une souris immobile (molette), la légende suit la nouvelle vignette
            strip.addEventListener('scroll', () => {
                if (pointer) showCaptionFor(document.elementFromPoint(pointer.x, pointer.y));
            });
            // Clic sur une vignette : le projet s'ouvre, la légende ne doit pas rester à sa fermeture
            strip.addEventListener('click', (e) => {
                if (!e.target.closest('.project-item')) return;
                pointer = null;
                showCaptionFor(null);
            });
        }

        // --- Navigation par clic (curseur directionnel) : fait défiler le strip ---
        if (strip) {
            document.addEventListener('click', (e) => {
                if (!document.body.classList.contains('nav-cursor-active')) return;
                if (document.body.classList.contains('project-open')) return; // géré par l'overlay projet
                if (document.body.classList.contains('overlay-open')) return; // contact ouvert
                if (e.target.closest('.site-header')) return;
                if (e.target.closest('#contact-overlay')) return;
                if (e.target.closest('.project-item')) return; // laisse le clic ouvrir le projet normalement

                const goLeft = e.clientX < window.innerWidth / 2;
                const amount = getStripJumpDistance();
                strip.scrollBy({ left: goLeft ? -amount : amount, behavior: 'smooth' });
                flashNavCursor(goLeft ? '«' : '»');
            });
        }
        // Gestion Overlay Contact centralisée
        const contactBtn = document.getElementById('contact-btn');
        const contactOverlay = document.getElementById('contact-overlay');
        if (contactBtn && contactOverlay) {
            contactBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation(); // Évite que le clic ne soit immédiatement capté par l'overlay
                const isActive = contactOverlay.classList.toggle('active');
                document.body.classList.toggle('overlay-open', isActive);
            });

            // Fermer au clic sur l'overlay (n'importe où : fond, texte, etc.)
            contactOverlay.addEventListener('click', () => {
                contactOverlay.classList.remove('active');
                document.body.classList.remove('overlay-open');
            });

            // Empêcher la fermeture lors du clic sur les liens (e-mail, tel, réseaux)
            const contactLinks = contactOverlay.querySelectorAll('a');
            contactLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.stopPropagation();
                });
            });

            // Fermer avec la touche Échap
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && contactOverlay.classList.contains('active')) {
                    contactOverlay.classList.remove('active');
                    document.body.classList.remove('overlay-open');
                }
            });
        }

        // Duplication de l'Expertise List pour le loop mobile
        const expertiseList = document.querySelector('.expertise-list');
        if (expertiseList) {
            expertiseList.innerHTML += expertiseList.innerHTML;
        }

        navItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                isNavHover = true;
                if (cursor) cursor.classList.add('nav-hover');
            });
            item.addEventListener('mouseleave', () => {
                isNavHover = false;
                if (cursor) cursor.classList.remove('nav-hover');
            });
        });

        // --- Toggle More Info / Less Info on info.html ---
        const moreInfoToggleBtn = document.getElementById('more-info-toggle');
        const togglableContentElements = document.querySelectorAll('.togglable-content');

        if (moreInfoToggleBtn && togglableContentElements.length > 0) {
            moreInfoToggleBtn.addEventListener('click', () => {
                document.body.classList.toggle('show-more-info');
                if (document.body.classList.contains('show-more-info')) {
                    moreInfoToggleBtn.textContent = 'Less Info';
                } else {
                    moreInfoToggleBtn.textContent = 'More Info';
                }
            });
        }
    }

    // État local pour la langue du SPA
    let currentLang = 'fr';
    let currentProjectData = null;
    let currentProjectKey = null;

    // --- GESTION DU PROJET OVERLAY (SPA) ---

    const projects = {
        agence_dici: {
            title: 'AGENCE DICI',
            desc_fr: 'Visual identity design for an independent real estate agency. A global project blending spatial design, furniture, photography, and advertising communication. Dec · 2025',
            desc_en: 'Visual identity design for an independent real estate agency. A global project blending spatial design, furniture, photography, and advertising communication. Dec · 2025',
            assets: [
                'projets/dici/dici_images-01.webp',
                'projets/dici/dici_images-02.webp',
                'projets/dici/dici_images-03.webp',
                'projets/dici/dici_images-04.webp',
                'projets/dici/dici_images-05.webp',
                'projets/dici/dici_images-06.webp',
                'projets/dici/dici_images-07.webp',
                'projets/dici/dici_homepage.gif'
            ]
        },
        the_culture_evolves: {
            title: 'THE CULTURE EVOLVES',
            desc_fr: 'Creation of a visual narrative and motion design for a cultural institution. An art direction designed to translate museum discourse into a contemporary language. Feb · 2025',
            desc_en: 'Creation of a visual narrative and motion design for a cultural institution. An art direction designed to translate museum discourse into a contemporary language. Feb · 2025',
            assets: [
                'projets/motion%20culture/culture%20evolves_low.mp4',
                'projets/motion%20culture/printculture.webp',
                'projets/motion%20culture/museum.webp',
                'projets/motion%20culture/ultuure.webp',
                'projets/motion%20culture/ticketculture.webp'
            ]
        },
        keblack: {
            title: 'KEBLACK',
            desc_fr: 'Visual identity created for a French-Congolese music label centered on typographic work inspired by a traditional mask. Research on the sign, logo, and letter design. Jan · 2026',
            desc_en: 'Visual identity created for a French-Congolese music label centered on typographic work inspired by a traditional mask. Research on the sign, logo, and letter design. Jan · 2026',
            assets: [
                'projets/keblack/keblack_post_0-01.webp',
                'projets/keblack/keblack_post_0-02.webp',
                'projets/keblack/keblack_post_0-03.webp',
                'projets/keblack/keblack_post_0-04.webp',
                'projets/keblack/keblack_post_0-05.webp',
                'projets/keblack/keblack_post_0-06.webp',
                'projets/keblack/keblack_post_0-07.webp'
            ]
        },
        cop1: {
            title: 'COP1',
            desc_fr: 'Advertising film developed within the Ici Barbès agency. Art direction, photography, and graphic design in collaboration with the copywriter. Sep · 2025',
            desc_en: 'Advertising film developed within the Ici Barbès agency. Art direction, photography, and graphic design in collaboration with the copywriter. Sep · 2025',
            assets: [
                'projets/cop1/cop1_05.webp',
                'projets/cop1/COP1_video.mp4',
                'projets/cop1/cop1_01.webp',
                'projets/cop1/cop1_04.webp'
            ]
        },
        sinequanon: {
            title: 'SINEQUANON',
            desc_fr: 'Immersive journey created for a solidarity race in partnership with Nike Run in Paris. Art direction combining installation, photography, and large-format printing at Place de la République. Mar · 2025',
            desc_en: 'Immersive journey created for a solidarity race in partnership with Nike Run in Paris. Art direction combining installation, photography, and large-format printing at Place de la République. Mar · 2025',
            assets: [
                'projets/sinequanon/visuel_05.webp',
                'projets/sinequanon/visuel_07.webp',
                'projets/sinequanon/visuel_02.webp',
                'projets/sinequanon/visuel_04.webp',
                'projets/sinequanon/visuel_01.gif',
                'projets/sinequanon/visuel_06.webp',
                'projets/sinequanon/visuel_03.webp'
            ]
        },
        memoire: {
            title: 'MÉMOIRE',
            desc_fr: 'Identity magazine about fashion and cultural appropriation. Combining writing, editing, and interviews, this thesis questions contemporary visual narratives. Sep · 2024',
            desc_en: 'Identity magazine about fashion and cultural appropriation. Combining writing, editing, and interviews, this thesis questions contemporary visual narratives. Sep · 2024',
            assets: [
                'projets/memoire/memoire_post_09.webp',
                'projets/memoire/memoire_post_02.webp',
                'projets/memoire/memoire_post_03.webp',
                'projets/memoire/memoire_post_04.webp',
                'projets/memoire/memoire_post_10.gif',
                'projets/memoire/memoire_post_05.webp',
                'projets/memoire/memoire_post_06.webp',
                'projets/memoire/memoire_post_07.webp',
                'projets/memoire/memoire_post_08.webp'
            ]
        },
        sunburn: {
            title: 'SUNBURN',
            desc_fr: 'Artistic collaboration with designer Nino for an experimental music video. Combining photography, video, and visual design, the project draws its inspiration from Thailand. Mar · 2026',
            desc_en: 'Artistic collaboration with designer Nino for an experimental music video. Combining photography, video, and visual design, the project draws its inspiration from Thailand. Mar · 2026',
            assets: [
                'projets/sunburn/visuel_01.webp',
                'projets/sunburn/visuel_06.webp',
                'projets/sunburn/visuel_02.mp4',
                'projets/sunburn/visuel_07.webp'
            ]
        },
        creolisation: {
            title: 'CRÉOLISATION',
            desc_fr: 'Artistic installation centered on creolization presented in a museum space in collaboration with the Musée de l\'histoire de l\'immigration in Paris. A project blending scenography, photography, object creation, and plastic research. Oct · 2025',
            desc_en: 'Artistic installation centered on creolization presented in a museum space in collaboration with the Musée de l\'histoire de l\'immigration in Paris. A project blending scenography, photography, object creation, and plastic research. Oct · 2025',
            assets: [
                'projets/pfe/visuel_01.webp',
                'projets/pfe/visuel_02.webp',
                'projets/pfe/visuel_03.webp',
                'projets/pfe/visuel_11.webp',
                'projets/pfe/visuel_04.webp',
                'projets/pfe/visuel_05.gif',
                'projets/pfe/visuel_06.webp',
                'projets/pfe/visuel_07.webp',
                'projets/pfe/visuel_09.webp',
                'projets/pfe/visuel_10.webp'
            ]
        },
        tha: {
            title: 'THA',
            desc_fr: 'Creation of the identity for a Thai cosmetic brand. Global art direction including photography, packaging, and digital design. Apr · 2026',
            desc_en: 'Creation of the identity for a Thai cosmetic brand. Global art direction including photography, packaging, and digital design. Apr · 2026',
            assets: [
                'projets/tha/visuel_01.webp',
                'projets/tha/visuel_02.webp',
                'projets/tha/visuel_03.webp',
                'projets/tha/visuel_04_low.mp4',
                'projets/tha/visuel_05.webp',
                'projets/tha/visuel_06.gif',
                'projets/tha/visuel_07.webp'
            ]
        },
        andersson_bell: {
            title: "ANDERSSON BELL",
            desc_fr: "Personal project around the creation of a showroom blending space, visual narrative, and scenography. Art direction inspired by the dialogue between Scandinavian design and South Korean aesthetics. May · 2026",
            desc_en: "Personal project around the creation of a showroom blending space, visual narrative, and scenography. Art direction inspired by the dialogue between Scandinavian design and South Korean aesthetics. May · 2026",
            assets: [
                'projets/adsb/adsb01.webp',
                'projets/adsb/adsb02.webp',
                'projets/adsb/adsb03.webp',
                'projets/adsb/adsb04.webp',
                'projets/adsb/adsb05.webp',
                'projets/adsb/adsb07.webp',
                'projets/adsb/adsb06.webp',
                'projets/adsb/adsb08.webp',
                'projets/adsb/adsb09.mp4',
                'projets/adsb/adsb10.webp'
            ]
        },
        osaka: {
            title: 'OSAKA',
            desc_fr: 'Photographic series taken in Japan, exploring the street scenes and urban atmosphere of Osaka. A documentary look at daily life and Japanese aesthetics. May · 2026',
            desc_en: 'Photographic series taken in Japan, exploring the street scenes and urban atmosphere of Osaka. A documentary look at daily life and Japanese aesthetics. May · 2026',
            assets: [
                'projets/japon/street01.webp',
                'projets/japon/street02.webp',
                'projets/japon/street03.webp',
                'projets/japon/street04.webp',
                'projets/japon/street05.webp',
                'projets/japon/street06.webp',
                'projets/japon/street09.webp',
                'projets/japon/street08.webp',
                'projets/japon/street07.webp',
                'projets/japon/street10.webp'
            ]
        },
        madamemo: {
            title: 'MADAME MO',
            desc_fr: 'A short film freely conceived for musical artist Calem Novo. Directed, produced and edited by Maïssane Dia-Deverre. Combining live-action footage, mixed media, 3D, visual experimentation and post-production. August · 2026',
            desc_en: 'A short film freely conceived for musical artist Calem Novo. Directed, produced and edited by Maïssane Dia-Deverre. Combining live-action footage, mixed media, 3D, visual experimentation and post-production. August · 2026',
            assets: [
                'projets/madamemo/madamemo_poster.webp',
                'projets/madamemo/short_film_mo.mp4'
            ]
        },
        posters: {
            title: 'POSTERS',
            desc_fr: 'Compilations of original posters, using mixed media for creative results. Production scheduled for September · 2026.',
            desc_en: 'Compilations of original posters, using mixed media for creative results. Production scheduled for September · 2026.',
            assets: [
                'projets/posters/01.webp',
                'projets/posters/lunch.webp',
                'projets/posters/02.webp',
                'projets/posters/03.webp',
                'projets/posters/04.webp',
                'projets/posters/05.webp',
                'projets/posters/06.webp',
                'projets/posters/07.webp',
                'projets/posters/08.webp',
                'projets/posters/09.webp'
            ]
        },
        extranails: {
            title: 'EXTRANAILS',
            desc_fr: 'A creative shoot for CCGRIF, exploring nail art through a playful visual approach. Art direction and photography.',
            desc_en: 'A creative shoot for CCGRIF, exploring nail art through a playful visual approach. Art direction and photography.',
            assets: [
                'projets/nails/nails01.webp',
                'projets/nails/nails02.webp',
                'projets/nails/nails03.webp',
                'projets/nails/nails04.webp',
                'projets/nails/nails05.webp',
                'projets/nails/nails06.webp'
            ]
        },
        jardin_des_exilees: {
            title: 'JARDIN DES EXILÉES',
            desc_fr: 'Fashion editorial inspired by the Pre-Raphaelites, placing a Rif woman at the heart of a romantic, ethereal world, displaced from its original era into the present. A meeting of heritage and exile, reimagining the place of women within artistic imaginaries.',
            desc_en: 'Fashion editorial inspired by the Pre-Raphaelites, placing a Rif woman at the heart of a romantic, ethereal world, displaced from its original era into the present. A meeting of heritage and exile, reimagining the place of women within artistic imaginaries.',
            assets: [
                'projets/jardin/jardin_1.webp',
                'projets/jardin/jardin_5.webp',
                'projets/jardin/jardin_6.webp',
                'projets/jardin/jardin_11.webp',
                'projets/jardin/jardin_7.webp',
                'projets/jardin/jardin_8bis.webp',
                'projets/jardin/jardin_9.webp'
            ]
        }
    };

   const overlay = document.getElementById('project-overlay');
    const titleEl = overlay ? overlay.querySelector('.project-title') : null;
    const descEl = overlay ? overlay.querySelector('.project-description') : null;
    const galleryEl = overlay ? overlay.querySelector('.project-gallery-layer') : null;
    const closeBtn = overlay ? overlay.querySelector('.project-close-btn') : null;

    // Molette verticale -> scroll horizontal dans la galerie du projet (Desktop)
    if (galleryEl) {
        galleryEl.addEventListener('wheel', (e) => {
            if (window.innerWidth <= 1024) return;
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                galleryEl.scrollLeft += e.deltaY;
            }
        }, { passive: false });
    }
    const langBtn = overlay ? overlay.querySelector('.project-lang-toggle') : null;
    const textLayer = overlay ? overlay.querySelector('.project-text-layer') : null;
    
    const videoOverlay = document.getElementById('video-overlay');
    const videoPlayer = document.getElementById('fullscreen-video');
    const videoCloseBtn = document.getElementById('video-close-btn');

    // --- INITIALISATION DES ÉVÉNEMENTS DE L'OVERLAY ---

    // Changement de langue
    if (langBtn) {
        langBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            currentLang = currentLang === 'fr' ? 'en' : 'fr';
            if (currentProjectData && descEl) {
                descEl.textContent = currentLang === 'fr' ? currentProjectData.desc_fr : currentProjectData.desc_en;
            }
        });
    }

    // Empêcher la fermeture de l'overlay quand on clique sur le bloc texte
    if (textLayer) {
        textLayer.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', closeProject);
    }
function preventWidows(element) {
    if (!element) return;

    element.innerHTML = element.innerHTML.replace(
        /(\S+)\s+(\S+)\s*$/,
        '$1&nbsp;$2'
    );
}
    function openProject(projectTitle) {
        if (!overlay || !titleEl || !descEl || !galleryEl) return;

        // Normalisation : "AGENCE DICI" -> "agence_dici"
        // Ajout de .normalize et .replace pour gérer les accents (MÉMOIRE -> memoire)
        const key = projectTitle ? projectTitle.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, '_') : 'default';
        const data = projects[key] || projects['default'];
        currentProjectData = data;
        currentProjectKey = key;

        // Injecter le texte
titleEl.textContent = data.title;
descEl.textContent = currentLang === 'fr'
    ? data.desc_fr
    : data.desc_en;

// Empêche le dernier mot du titre de passer seul à la ligne
preventWidows(titleEl);

        // Vider la galerie et la remplir avec les images du projet cliqué
        galleryEl.innerHTML = '';
        if (data.assets && Array.isArray(data.assets)) {
            data.assets.forEach((imageUrl, index) => {
                const isVideoAsset = imageUrl.toLowerCase().endsWith('.mp4');
                const isGifTrigger = imageUrl.toLowerCase().endsWith('.gif') && data.video; // GIF qui déclenche un overlay vidéo séparé
                let element;

                if (isVideoAsset) {
                    element = document.createElement('video');
                    element.src = imageUrl.replace(/^PROG\//, '');
                    element.alt = `${data.title} - Video ${index + 1}`; // Texte alternatif pour l'accessibilité
                    element.className = 'project-gallery-img'; // Réutilise la classe CSS des images pour le style
                    element.controls = true; // Affiche les contrôles de lecture/pause
                    element.autoplay = true; // Lecture automatique
                    element.loop = true; // Lecture en boucle
                    element.muted = true; // Essentiel pour l'autoplay sur la plupart des navigateurs et mobiles
                    element.playsInline = true; // Permet la lecture en ligne sur iOS
                    element.preload = 'metadata'; // Optimise le chargement en ne chargeant que les métadonnées
                } else {
                    element = document.createElement('img');
                    element.src = imageUrl.replace(/^PROG\//, '');
                    element.alt = `${data.title} - Image ${index + 1}`;
                    element.className = 'project-gallery-img';
                }

                // GIF déclenchant une vidéo : clic pour l'ouvrir, plus de hover PLAY,
                // et le clic ne doit pas fermer l'overlay ni déclencher la navigation
                if (isGifTrigger) {
                    element.addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (data.video) {
                            openVideoPlayer(data.video);
                        }
                    });
                }

                galleryEl.appendChild(element);
            });
        }
 // Ajout des boutons PREV / CLOSE / NEXT à la fin de la galerie (flux du scroll)
        const navControls = document.createElement('div');
        navControls.className = 'project-nav-controls';

        const prevBtn = document.createElement('button');
        prevBtn.className = 'project-close-btn project-prev-btn';
        prevBtn.textContent = 'PREV';
        prevBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); navigateProject(-1); });

        const bottomCloseBtn = document.createElement('button');
        bottomCloseBtn.className = 'project-close-btn project-close-btn-bottom';
        bottomCloseBtn.textContent = 'CLOSE';
        bottomCloseBtn.addEventListener('click', (e) => { e.preventDefault(); closeProject(); });

        const nextBtn = document.createElement('button');
        nextBtn.className = 'project-close-btn project-next-btn';
        nextBtn.textContent = 'NEXT';
        nextBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); navigateProject(1); });

        navControls.appendChild(prevBtn);
        navControls.appendChild(bottomCloseBtn);
        navControls.appendChild(nextBtn);
        galleryEl.appendChild(navControls);
        // Activer l'overlay et les styles globaux
        overlay.classList.add('active');
        document.body.classList.add('project-open');
        // Repart du début du contenu à chaque (ré)ouverture, y compris lors d'un changement via PREV/NEXT
        galleryEl.scrollLeft = 0;
        overlay.scrollTop = 0;
    }

    // Ordre des projets = ordre des vignettes dans le strip de la homepage (source unique de vérité)
    function getProjectOrder() {
        const keys = Array.from(document.querySelectorAll('.project-strip .project-item[data-title]'))
            .map(item => item.getAttribute('data-title').toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim().replace(/\s+/g, '_'));
        return Array.from(new Set(keys)); // dédoublonne les clones du loop infini, en conservant l'ordre
    }

    // Navigation cyclique entre projets (PREV: -1, NEXT: 1)
    function navigateProject(direction) {
        const order = getProjectOrder();
        if (!order.length || !currentProjectKey) return;
        const currentIndex = order.indexOf(currentProjectKey);
        if (currentIndex === -1) return;
        const nextIndex = (currentIndex + direction + order.length) % order.length;
        openProject(order[nextIndex]);
    }

    // --- GESTION VIDEO PLAYER ---
    function openVideoPlayer(videoSrc) {
        if (!videoOverlay || !videoPlayer) return;
        
        // Injecter la source et lancer la lecture
        videoPlayer.src = videoSrc;
        history.pushState({ videoOpen: true }, ''); // Permet le history.back()
        videoOverlay.classList.add('active');
        videoPlayer.play();
    }

    function closeVideoPlayer() {
        if (!videoOverlay || !videoPlayer) return;

        videoOverlay.classList.remove('active');
        videoPlayer.pause();
        videoPlayer.src = ''; // Vide la source pour libérer la mémoire
        videoPlayer.load();
    }

    function closeProject() {
        if (!overlay) return;

        overlay.classList.remove('active');
        document.body.classList.remove('project-open');
        // Nettoyage optionnel après transition
        setTimeout(() => {
            galleryEl.innerHTML = '';
        }, 400);
    }

    // Écouteurs d'événements délégués pour les projets (y compris les clones)
    document.addEventListener('click', (e) => {
        const projectItem = e.target.closest('.project-item');
        if (projectItem) {
            const title = projectItem.getAttribute('data-title');
            
            // Transition fluide spécifique mobile : on laisse le temps de voir le changement de couleur
            if (window.matchMedia("(max-width: 768px)").matches) {
                // On active visuellement l'item (couleur + scale)
                projectItem.classList.add('item-tapping');
                
                // Délai synchronisé avec la transition CSS (0.4s) pour un rendu fluide
                setTimeout(() => {
                    openProject(title);
                    projectItem.classList.remove('item-tapping');
                }, 450);
            } else {
                openProject(title);
            }
        }
    });

    // Clic sur l'overlay projet (Desktop uniquement) :
    // - clic dans le bloc texte → ignoré
    // - clic sur une vidéo → ignoré (contrôles natifs : play/pause/son/plein écran)
    // - clic sur un bouton close → son propre gestionnaire ferme le projet
    // - curseur directionnel actif → on fait défiler la galerie au lieu de fermer
    // - sinon → comportement original : fermeture du projet
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024) return;

            if (e.target.closest('.project-text-layer')) return;
            if (e.target.closest('video')) return;
            if (e.target.closest('.project-close-btn')) return;

            if (document.body.classList.contains('nav-cursor-active') && galleryEl) {
                const goLeft = e.clientX < window.innerWidth / 2;
                const amount = getGalleryJumpDistance(galleryEl);
                galleryEl.scrollBy({ left: goLeft ? -amount : amount, behavior: 'smooth' });
                flashNavCursor(goLeft ? '«' : '»');
                return;
            }

            closeProject();
        });
    }

    // Bouton Close de la vidéo : history.back()
    if (videoCloseBtn) {
        videoCloseBtn.addEventListener('click', () => {
            history.back();
        });
    }

    window.addEventListener('popstate', () => {
        closeVideoPlayer();
    });

    // Arrivée depuis la page WORK (index.html?project=xxx) : ouvre directement le projet correspondant
    const urlProject = new URLSearchParams(window.location.search).get('project');
    if (urlProject && projects[urlProject]) {
        openProject(urlProject);
    }
});
