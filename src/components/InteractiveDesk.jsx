/**
 * @file InteractiveDesk.jsx
 * @description Bureau vu de dessus interactif (v2) avec tilt 3D, écrans vivants (carrousels),
 * galerie dans le panneau latéral, dock de navigation rapide et palette de commandes (Ctrl + K).
 */
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
    motion,
    AnimatePresence,
    useMotionValue,
    useSpring,
    useTransform,
} from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
    X,
    ExternalLink,
    Github,
    ArrowRight,
    FileText,
    Mail,
    GraduationCap,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Search,
    Command,
    Briefcase,
    User,
    Sparkles,
} from 'lucide-react';

const InteractiveDesk = ({ projectsData, setCurrentPage, refs, theme, CV_FR, CV_EN }) => {
    const { t, i18n } = useTranslation();
    const isFr = i18n.language.startsWith('fr');
    const isDark = theme === 'dark';
    const cvPath = isFr ? CV_FR : CV_EN;

    const [activeProject, setActiveProject] = useState(null);
    const [drawerImageIndex, setDrawerImageIndex] = useState(0);
    const [isCmdOpen, setIsCmdOpen] = useState(false);
    const [cmdQuery, setCmdQuery] = useState('');
    const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

    // Carrousels "vivants" directement sur les écrans du laptop et du téléphone
    const [laptopSlide, setLaptopSlide] = useState(0);
    const [phoneSlide, setPhoneSlide] = useState(0);

    const deskRef = useRef(null);
    const cmdInputRef = useRef(null);

    // Effet Tilt 3D fluide avec Framer Motion
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4, -4]), {
        stiffness: 180,
        damping: 22,
    });
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4, 4]), {
        stiffness: 180,
        damping: 22,
    });

    const findProject = (id) => projectsData.find((p) => p.id === id);
    const projectStages = findProject('project_stages');
    const projectMobile = findProject('project1');
    const projectBattleship = findProject('project2');
    const projectBank = findProject('project3');
    const projectDice = findProject('project4');

    const laptopImages = projectStages?.images?.length
        ? projectStages.images
        : projectStages
        ? [projectStages.image]
        : [];

    const drawerImages = activeProject
        ? activeProject.images?.length
            ? activeProject.images
            : [activeProject.image]
        : [];

    const phoneImages = projectMobile?.images?.length
        ? projectMobile.images
        : projectMobile
        ? [projectMobile.image]
        : [];

    // Rotation douce des écrans du bureau (laptop et smartphone)
    useEffect(() => {
        if (laptopImages.length <= 1 && phoneImages.length <= 1) return;
        const interval = setInterval(() => {
            if (laptopImages.length > 1) {
                setLaptopSlide((prev) => (prev + 1) % laptopImages.length);
            }
            if (phoneImages.length > 1) {
                setPhoneSlide((prev) => (prev + 1) % phoneImages.length);
            }
        }, 3800);
        return () => clearInterval(interval);
    }, [laptopImages.length, phoneImages.length]);

    // Raccourci clavier Ctrl+K / Cmd+K pour la palette de commandes
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsCmdOpen((prev) => !prev);
            } else if (e.key === 'Escape') {
                setIsCmdOpen(false);
                setActiveProject(null);
            } else if (activeProject && drawerImages.length > 1) {
                if (e.key === 'ArrowRight') {
                    setDrawerImageIndex((prev) => (prev + 1) % drawerImages.length);
                } else if (e.key === 'ArrowLeft') {
                    setDrawerImageIndex(
                        (prev) => (prev - 1 + drawerImages.length) % drawerImages.length
                    );
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeProject, drawerImages.length]);

    useEffect(() => {
        if (isCmdOpen && cmdInputRef.current) {
            setTimeout(() => cmdInputRef.current?.focus(), 50);
        } else {
            setCmdQuery('');
        }
    }, [isCmdOpen]);

    const handleMouseMove = (e) => {
        if (!deskRef.current) return;
        const rect = deskRef.current.getBoundingClientRect();
        const xPct = (e.clientX - rect.left) / rect.width;
        const yPct = (e.clientY - rect.top) / rect.height;
        setMousePos({ x: xPct * 100, y: yPct * 100 });
        mouseX.set(xPct - 0.5);
        mouseY.set(yPct - 0.5);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    const openProject = (project) => {
        if (!project) return;
        setDrawerImageIndex(0);
        setActiveProject(project);
    };

    const scrollToSection = (ref) => {
        setIsCmdOpen(false);
        if (ref?.current) {
            ref.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Liste des actions pour la palette Ctrl+K
    const commandItems = useMemo(() => {
        const items = projectsData.map((p) => ({
            id: `proj-${p.id}`,
            label: p.cardTitle,
            category: t('projects_title'),
            icon: <Sparkles size={15} className="text-sky-500" />,
            action: () => {
                setIsCmdOpen(false);
                openProject(p);
            },
        }));

        items.push(
            {
                id: 'nav-exp',
                label: t('experience_title'),
                category: 'Navigation',
                icon: <Briefcase size={15} className="text-slate-400" />,
                action: () => scrollToSection(refs?.experienceRef),
            },
            {
                id: 'nav-edu',
                label: t('education_title'),
                category: 'Navigation',
                icon: <GraduationCap size={15} className="text-slate-400" />,
                action: () => scrollToSection(refs?.formationRef),
            },
            {
                id: 'nav-about',
                label: t('about_title'),
                category: 'Navigation',
                icon: <User size={15} className="text-slate-400" />,
                action: () => scrollToSection(refs?.aproposRef),
            },
            {
                id: 'nav-contact',
                label: t('hero_button_contact'),
                category: 'Action',
                icon: <Mail size={15} className="text-sky-500" />,
                action: () => scrollToSection(refs?.contactRef),
            },
            {
                id: 'action-cv',
                label: `${t('about_cv_view')} (${isFr ? 'FR' : 'EN'})`,
                category: 'Action',
                icon: <FileText size={15} className="text-sky-500" />,
                action: () => {
                    setIsCmdOpen(false);
                    window.open(cvPath, '_blank', 'noopener,noreferrer');
                },
            }
        );

        const q = cmdQuery.trim().toLowerCase();
        if (!q) return items;
        return items.filter(
            (item) =>
                item.label.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q)
        );
    }, [projectsData, cmdQuery, t, refs, cvPath, isFr]);

    const deskItemClass =
        'group relative cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-sky-500 rounded-2xl';

    const labelBadgeClass =
        'pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900 dark:bg-sky-500 px-3 py-1 text-xs font-semibold text-white shadow-lg opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-200 z-30';

    return (
        <section
            id="accueil"
            ref={refs?.accueilRef}
            className={`relative min-h-screen w-full pt-24 pb-16 px-4 md:px-8 flex flex-col items-center justify-center overflow-hidden transition-colors ${
                isDark
                    ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white'
                    : 'bg-gradient-to-br from-slate-50 via-white to-sky-50 text-slate-900'
            }`}
        >
            {/* En-tête minimaliste + bouton Ctrl+K */}
            <div className="relative z-10 text-center mb-6 max-w-2xl">
                <h1 className="text-3xl md:text-5xl font-extrabold font-heading tracking-tight mb-3">
                    {t('hero_greeting')}{' '}
                    <span className="text-sky-500">Yasser Manouzi</span>
                </h1>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsCmdOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 shadow-sm hover:border-sky-500 dark:hover:border-sky-500 transition-colors"
                    >
                        <Search size={13} className="text-sky-500" />
                        <span>
                            {isFr
                                ? 'Recherche rapide (projets, CV, contact)…'
                                : 'Quick search (projects, CV, contact)…'}
                        </span>
                        <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-[10px] font-semibold">
                            <Command size={10} />K
                        </kbd>
                    </button>
                </div>
                <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 animate-pulse">
                    {isFr
                        ? 'Cliquez sur les objets pour explorer'
                        : 'Click on the objects to explore'}
                </p>
            </div>

            {/* ================= ESPACE DE TRAVAIL VU DE DESSUS (TILT 3D) ================= */}
            <div style={{ perspective: 1200 }} className="w-full max-w-5xl">
                <motion.div
                    ref={deskRef}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                    className={`relative w-full rounded-3xl p-6 md:p-10 shadow-2xl border overflow-hidden transition-colors ${
                        isDark
                            ? 'bg-slate-800/85 border-slate-700/80'
                            : 'bg-[#e8edf3] border-white/90'
                    }`}
                >
                    {/* Lueur dynamique qui suit le curseur */}
                    <div
                        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
                        style={{
                            backgroundImage: `radial-gradient(560px circle at ${mousePos.x}% ${mousePos.y}%, ${
                                isDark ? 'rgba(56,189,248,0.16)' : 'rgba(14,165,233,0.16)'
                            }, transparent 45%)`,
                        }}
                    />

                    {/* Grille discrète façon tapis de bureau */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-20 dark:opacity-15"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
                            backgroundSize: '36px 36px',
                        }}
                    />

                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center min-h-[430px]">
                        {/* --- COLONNE GAUCHE : Formation + BNG + Dés --- */}
                        <div className="md:col-span-3 flex flex-col gap-5 items-center">
                            <button
                                type="button"
                                onClick={() => scrollToSection(refs?.formationRef)}
                                className={`${deskItemClass} w-full max-w-[200px]`}
                            >
                                <span className={labelBadgeClass}>
                                    {t('education_title')}
                                </span>
                                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 p-4 flex items-center gap-3">
                                    <div className="p-2.5 rounded-lg bg-sky-500/15 text-sky-500">
                                        <GraduationCap size={20} />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs font-bold text-slate-800 dark:text-white">
                                            {t('education_title')}
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            ULaval • Montmorency • UQAM
                                        </p>
                                    </div>
                                </div>
                            </button>

                            {projectBattleship && (
                                <button
                                    type="button"
                                    onClick={() => openProject(projectBattleship)}
                                    className={`${deskItemClass} w-full max-w-[200px]`}
                                >
                                    <span className={labelBadgeClass}>
                                        {projectBattleship.cardTitle}
                                    </span>
                                    <div className="bg-[#1e293b] text-white rounded-2xl shadow-lg border-2 border-slate-600 p-3">
                                        <div className="bg-[#2E3E50] rounded-lg h-20 flex items-center justify-center p-2 mb-2">
                                            <img
                                                src={projectBattleship.image}
                                                alt={projectBattleship.cardTitle}
                                                className="h-full w-full object-contain"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between px-1">
                                            <div className="w-5 h-5 rounded-full bg-slate-700 border border-slate-500" />
                                            <span className="text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
                                                BNG
                                            </span>
                                            <div className="flex gap-1">
                                                <span className="w-2 h-2 rounded-full bg-sky-400" />
                                                <span className="w-2 h-2 rounded-full bg-rose-400" />
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            )}

                            {projectDice && (
                                <button
                                    type="button"
                                    onClick={() => openProject(projectDice)}
                                    className={`${deskItemClass} w-full max-w-[185px]`}
                                >
                                    <span className={labelBadgeClass}>
                                        {projectDice.cardTitle}
                                    </span>
                                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 p-3 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-[#2E3E50] p-1.5 flex-shrink-0">
                                            <img
                                                src={projectDice.image}
                                                alt={projectDice.cardTitle}
                                                className="w-full h-full object-contain"
                                            />
                                        </div>
                                        <div className="text-left">
                                            <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight">
                                                {projectDice.cardTitle}
                                            </p>
                                            <p className="text-[10px] text-sky-500 font-medium">
                                                {t('project_view')}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            )}
                        </div>

                        {/* --- COLONNE CENTRE : Laptop vivant (GSW) + Carte Banque --- */}
                        <div className="md:col-span-6 flex flex-col items-center gap-6">
                            {projectStages && (
                                <button
                                    type="button"
                                    onClick={() => openProject(projectStages)}
                                    className={`${deskItemClass} w-full max-w-[430px]`}
                                >
                                    <span className={labelBadgeClass}>
                                        {projectStages.cardTitle}
                                    </span>
                                    <div className="bg-slate-900 rounded-2xl p-3 shadow-2xl border border-slate-700">
                                        <div className="bg-[#2E3E50] rounded-xl h-48 md:h-56 overflow-hidden flex items-center justify-center relative p-2">
                                            <AnimatePresence mode="wait">
                                                <motion.img
                                                    key={laptopImages[laptopSlide]}
                                                    src={laptopImages[laptopSlide]}
                                                    alt={projectStages.cardTitle}
                                                    initial={{ opacity: 0, scale: 1.02 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0 }}
                                                    transition={{ duration: 0.4 }}
                                                    className="w-full h-full object-contain rounded-lg bg-white"
                                                />
                                            </AnimatePresence>
                                            <span className="absolute bottom-2 right-2 text-[10px] bg-slate-900/75 text-sky-300 px-2 py-0.5 rounded-full backdrop-blur-sm">
                                                .NET • Blazor
                                            </span>
                                            {/* Indicateurs de slide */}
                                            {laptopImages.length > 1 && (
                                                <div className="absolute bottom-2 left-2 flex gap-1">
                                                    {laptopImages.map((_, i) => (
                                                        <span
                                                            key={i}
                                                            className={`h-1.5 rounded-full transition-all ${
                                                                i === laptopSlide
                                                                    ? 'w-4 bg-sky-400'
                                                                    : 'w-1.5 bg-white/40'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <div className="mt-3 px-2 flex items-center justify-between">
                                            <span className="text-[11px] font-semibold text-slate-200 truncate">
                                                {projectStages.cardTitle}
                                            </span>
                                            <span className="text-[10px] text-sky-400 font-medium">
                                                {isFr ? 'Cliquer pour ouvrir' : 'Click to open'}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            )}

                            {projectBank && (
                                <button
                                    type="button"
                                    onClick={() => openProject(projectBank)}
                                    className={`${deskItemClass} w-full max-w-[270px]`}
                                >
                                    <span className={labelBadgeClass}>
                                        {projectBank.cardTitle}
                                    </span>
                                    <div className="bg-gradient-to-r from-sky-600 to-slate-800 text-white rounded-xl p-4 shadow-lg flex items-center justify-between gap-3">
                                        <div className="text-left">
                                            <p className="text-[10px] uppercase tracking-widest text-sky-200">
                                                Web App
                                            </p>
                                            <p className="text-sm font-bold leading-tight">
                                                {projectBank.cardTitle}
                                            </p>
                                        </div>
                                        <div className="w-11 h-11 rounded-lg bg-[#2E3E50]/80 p-1.5 flex-shrink-0">
                                            <img
                                                src={projectBank.image}
                                                alt={projectBank.cardTitle}
                                                className="w-full h-full object-contain"
                                            />
                                        </div>
                                    </div>
                                </button>
                            )}
                        </div>

                        {/* --- COLONNE DROITE : Contact + Smartphone vivant (SAM) + CV --- */}
                        <div className="md:col-span-3 flex flex-col gap-5 items-center">
                            <button
                                type="button"
                                onClick={() => scrollToSection(refs?.contactRef)}
                                className={`${deskItemClass} w-full max-w-[200px]`}
                            >
                                <span className={labelBadgeClass}>
                                    {t('hero_button_contact')}
                                </span>
                                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 p-4 flex items-center gap-3">
                                    <div className="p-2.5 rounded-lg bg-sky-500/15 text-sky-500">
                                        <Mail size={20} />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs font-bold text-slate-800 dark:text-white">
                                            {t('hero_button_contact')}
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            GitHub • LinkedIn
                                        </p>
                                    </div>
                                </div>
                            </button>

                            {projectMobile && (
                                <button
                                    type="button"
                                    onClick={() => openProject(projectMobile)}
                                    className={`${deskItemClass} w-40`}
                                >
                                    <span className={labelBadgeClass}>
                                        {projectMobile.cardTitle}
                                    </span>
                                    <div className="bg-slate-900 rounded-[26px] p-2 shadow-xl border-2 border-slate-700">
                                        <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto mb-2" />
                                        <div className="bg-[#2E3E50] rounded-2xl h-44 overflow-hidden relative flex items-center justify-center p-1.5">
                                            <AnimatePresence mode="wait">
                                                <motion.img
                                                    key={phoneImages[phoneSlide]}
                                                    src={phoneImages[phoneSlide]}
                                                    alt={projectMobile.cardTitle}
                                                    initial={{ opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -6 }}
                                                    transition={{ duration: 0.4 }}
                                                    className="w-full h-full object-contain rounded-xl"
                                                />
                                            </AnimatePresence>
                                        </div>
                                        <p className="text-[10px] font-semibold text-center text-sky-300 mt-1.5">
                                            SAM Mobile
                                        </p>
                                    </div>
                                </button>
                            )}

                            <a
                                href={cvPath}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${deskItemClass} w-full max-w-[200px]`}
                            >
                                <span className={labelBadgeClass}>
                                    {t('about_cv_view')}
                                </span>
                                <div className="bg-sky-500 text-white rounded-xl shadow-lg p-3.5 flex items-center justify-center gap-2 font-semibold text-sm hover:bg-sky-600 transition-colors">
                                    <FileText size={18} />
                                    <span>CV ({isFr ? 'FR' : 'EN'})</span>
                                </div>
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Dock de navigation rapide (idéal mobile/tablette) */}
            <div className="mt-8 flex justify-center px-4 w-full">
                <nav
                    aria-label={isFr ? 'Navigation rapide du bureau' : 'Quick desk navigation'}
                    className="inline-flex flex-wrap items-center justify-center gap-1 sm:gap-2 px-3 py-2 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 shadow-lg"
                >
                    <button
                        type="button"
                        onClick={() => scrollToSection(refs?.aproposRef)}
                        className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-sky-500 dark:hover:text-sky-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        {t('about_title')}
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollToSection(refs?.projetsRef)}
                        className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-sky-500 dark:hover:text-sky-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        {t('projects_title')}
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollToSection(refs?.experienceRef)}
                        className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-sky-500 dark:hover:text-sky-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        {t('experience_title')}
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollToSection(refs?.formationRef)}
                        className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-sky-500 dark:hover:text-sky-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        {t('education_title')}
                    </button>
                    <button
                        type="button"
                        onClick={() => scrollToSection(refs?.contactRef)}
                        className="px-3 py-1.5 text-xs sm:text-sm font-medium text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-900/30 rounded-full transition-colors"
                    >
                        {t('hero_button_contact')}
                    </button>
                </nav>
            </div>

            {/* Lien discret vers la vue classique */}
            <button
                type="button"
                onClick={() => scrollToSection(refs?.projetsRef)}
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-500 dark:hover:text-sky-400 transition-colors"
            >
                <span>{isFr ? 'Voir la vue classique' : 'View classic layout'}</span>
                <ChevronDown size={18} className="animate-bounce" />
            </button>

            {/* ================= PANNEAU LATÉRAL (DRAWER + GALERIE) ================= */}
            <AnimatePresence>
                {activeProject && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setActiveProject(null)}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                        />
                        <motion.aside
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                            className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-50 p-6 overflow-y-auto flex flex-col border-l border-slate-200 dark:border-slate-800"
                        >
                            <div className="flex items-center justify-between mb-5">
                                <span className="text-xs font-semibold uppercase tracking-wider text-sky-500">
                                    {t('projects_title')}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setActiveProject(null)}
                                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                                    aria-label="Fermer"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Galerie interactive */}
                            <div className="relative bg-[#2E3E50] rounded-2xl h-56 overflow-hidden flex items-center justify-center mb-5 group">
                                <img
                                    src={drawerImages[drawerImageIndex]}
                                    alt={activeProject.cardTitle}
                                    className="w-full h-full object-contain"
                                />
                                {drawerImages.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDrawerImageIndex(
                                                    (prev) =>
                                                        (prev - 1 + drawerImages.length) %
                                                        drawerImages.length
                                                )
                                            }
                                            className="absolute left-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors"
                                            aria-label="Précédent"
                                        >
                                            <ChevronLeft size={18} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDrawerImageIndex(
                                                    (prev) => (prev + 1) % drawerImages.length
                                                )
                                            }
                                            className="absolute right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors"
                                            aria-label="Suivant"
                                        >
                                            <ChevronRight size={18} />
                                        </button>
                                        <span className="absolute bottom-2 right-2 text-[11px] bg-black/60 text-white px-2 py-0.5 rounded-full">
                                            {drawerImageIndex + 1} / {drawerImages.length}
                                        </span>
                                    </>
                                )}
                            </div>

                            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-white mb-3">
                                {activeProject.pageTitle || activeProject.cardTitle}
                            </h3>

                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                                {activeProject.description}
                            </p>

                            <div className="mt-auto flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const id = activeProject.id;
                                        setActiveProject(null);
                                        setCurrentPage(id);
                                    }}
                                    className="w-full py-3 px-5 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg"
                                >
                                    <span>{t('project_view')}</span>
                                    <ArrowRight size={18} />
                                </button>
                                {activeProject.repoUrl && (
                                    <a
                                        href={activeProject.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-3 px-5 rounded-full border-2 border-slate-200 dark:border-slate-700 hover:border-sky-500 dark:hover:border-sky-500 text-slate-800 dark:text-white font-semibold flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <Github size={18} />
                                        <span>Code (GitHub)</span>
                                        <ExternalLink size={14} />
                                    </a>
                                )}
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* ================= PALETTE DE COMMANDES (CTRL + K) ================= */}
            <AnimatePresence>
                {isCmdOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCmdOpen(false)}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: -12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: -12 }}
                            transition={{ duration: 0.18 }}
                            className="fixed top-[18%] left-1/2 -translate-x-1/2 w-[92%] max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden"
                        >
                            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                                <Search size={18} className="text-sky-500" />
                                <input
                                    ref={cmdInputRef}
                                    type="text"
                                    value={cmdQuery}
                                    onChange={(e) => setCmdQuery(e.target.value)}
                                    placeholder={
                                        isFr
                                            ? 'Aller vers un projet, section ou CV…'
                                            : 'Jump to a project, section or CV…'
                                    }
                                    className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setIsCmdOpen(false)}
                                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500"
                                >
                                    ESC
                                </button>
                            </div>
                            <div className="max-h-[70vh] overflow-y-auto p-2">
                                {commandItems.length === 0 ? (
                                    <p className="text-center text-sm text-slate-500 py-6">
                                        {isFr ? 'Aucun résultat.' : 'No results.'}
                                    </p>
                                ) : (
                                    commandItems.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={item.action}
                                            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 transition-colors"
                                        >
                                            <span className="flex items-center gap-3">
                                                {item.icon}
                                                <span className="font-medium">{item.label}</span>
                                            </span>
                                            <span className="text-[11px] text-slate-400">
                                                {item.category}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </section>
    );
};

export default InteractiveDesk;