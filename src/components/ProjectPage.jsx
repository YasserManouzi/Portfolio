import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
// N'oublie pas d'importer ces icônes pour la visionneuse
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Affiche la page de détails pour un projet spécifique.
 * @param {object} props - Les propriétés du projet à afficher.
 * @param {string} props.title - Le titre complet du projet.
 * @param {string} props.description - La description courte du projet.
 * @param {string} props.details - La description détaillée du projet.
 * @param {Array<string>} props.images - Le tableau contenant les chemins vers les images grand format.
 * @param {function} props.scrollToSection - Fonction pour revenir à la section des projets.
 */
const ProjectPage = ({ title, description, details, images = [], scrollToSection }) => {
    const { t } = useTranslation();
    
    // État pour gérer la Lightbox : null = fermée, sinon contient l'index de l'image (0, 1, 2...)
    const [lightboxIndex, setLightboxIndex] = useState(null);

    // Fonctions de navigation de la visionneuse
    const closeLightbox = () => setLightboxIndex(null);
    const nextImage = (e) => {
        e.stopPropagation();
        setLightboxIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };
    const prevImage = (e) => {
        e.stopPropagation();
        setLightboxIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    return (
        <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors flex justify-center items-start py-12 relative">
            <div className="w-full max-w-4xl mx-auto px-6 py-12 pt-24 animate-fade-in-up">
                
                {/* Bouton pour retourner à la liste des projets */}
                <button
                    onClick={(e) => scrollToSection(e, 'projets')}
                    className="flex items-center gap-2 text-sky-500 hover:text-sky-600 font-semibold mb-8 transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    {t('project_page_back_to_projects')}
                </button>

                {/* Contenu du projet */}
                <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4 font-heading">{title}</h1>
                <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-6">{description}</p>

                {/* --- ZONE GALERIE --- */}
                {images.length > 0 && (
                    <div className="mb-8">
                        {/* Image principale (la première du tableau) */}
                        <div 
                            className="rounded-lg overflow-hidden shadow-lg bg-gray-100 dark:bg-gray-800 flex justify-center items-center p-4 cursor-pointer group relative"
                            onClick={() => setLightboxIndex(0)}
                        >
                            <img src={images[0]} alt={`${t('project_page_image_alt')} ${title}`} className="max-h-96 object-contain rounded-lg transition-transform duration-300 group-hover:scale-105" />
                            
                            {/* Superposition "Agrandir" au survol */}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <span className="text-white font-semibold flex items-center gap-2">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                                    Cliquez pour agrandir
                                </span>
                            </div>
                        </div>

                        {/* Miniatures (s'affichent seulement s'il y a plus d'une image) */}
                        {images.length > 1 && (
                            <div className="flex gap-4 mt-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-sky-500 scrollbar-track-gray-200">
                                {images.map((img, idx) => (
                                    <img
                                        key={idx}
                                        src={img}
                                        alt={`${title} miniature ${idx + 1}`}
                                        className="h-20 w-32 object-cover rounded-md cursor-pointer border-2 border-transparent hover:border-sky-500 transition-colors shadow-sm"
                                        onClick={() => setLightboxIndex(idx)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Détails du projet */}
                <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
                    <h3 className="text-2xl font-bold mb-4 font-heading dark:text-white">{t('project_page_details_title')}</h3>
                    <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{details}</p>
                </div>
            </div>

            {/* ======================= LIGHTBOX MODAL ======================= */}
            {lightboxIndex !== null && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm" 
                    onClick={closeLightbox}
                >
                    {/* Bouton Fermer */}
                    <button onClick={closeLightbox} className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors">
                        <X size={40} />
                    </button>

                    {/* Navigation Précédent */}
                    {images.length > 1 && (
                        <button onClick={prevImage} className="absolute left-4 md:left-10 text-white/70 hover:text-white transition-colors p-2 bg-white/10 rounded-full hover:bg-white/20">
                            <ChevronLeft size={40} />
                        </button>
                    )}

                    {/* Image en plein écran */}
                    <div className="relative max-w-6xl max-h-[90vh] px-4 w-full flex justify-center" onClick={(e) => e.stopPropagation()}>
                        <img 
                            src={images[lightboxIndex]} 
                            alt={`Capture d'écran ${lightboxIndex + 1}`} 
                            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                        />
                        
                        {/* Compteur d'images */}
                        {images.length > 1 && (
                            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-white/70 font-medium bg-black/50 px-4 py-1 rounded-full">
                                {lightboxIndex + 1} / {images.length}
                            </div>
                        )}
                    </div>

                    {/* Navigation Suivant */}
                    {images.length > 1 && (
                        <button onClick={nextImage} className="absolute right-4 md:right-10 text-white/70 hover:text-white transition-colors p-2 bg-white/10 rounded-full hover:bg-white/20">
                            <ChevronRight size={40} />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ProjectPage;