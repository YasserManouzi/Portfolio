/**
 * @file projectsData.js
 * @description Contient les données relatives aux projets.
 */
export const getProjectsData = (t) => [

    { 
        id: 'project_stages', 
        cardTitle: t('project_stages_card_title'), 
        pageTitle: t('project_stages_page_title'), 
        description: t('project_stages_description'), 
        image: 'images/logoGestionStage.png', // Chemin vers votre nouveau logo
        images: [
            'images/imageGestionStage.png', // Capture d'écran principale
            'images/imageGestionStage2.png',
            'images/imageGestionStage3.png',
            'images/imageGestionStage4.png',
            'images/imageGestionStage5.png' // Autre capture (exemple)
        ], 
        details: t('project_stages_details'), 
        repoUrl: 'https://github.com/YasserManouzi/GestionStages' // À adapter
    },
    { 
        id: 'project1', 
        cardTitle: t('project1_card_title'), 
        pageTitle: t('project1_page_title'), 
        description: t('project1_description'), 
        image: 'images/logoStageApp.png', 
        // 👇 On remplace fullImage par un tableau d'images
        images: [
            'images/imageAppStage.png',
            'images/imageAppStage2.png',
            'images/imageAppStage3.png',

            
            // Ajoute tes autres captures ici plus tard, ex: 'images/stage2.png'
        ], 
        details: t('project1_details'), 
        repoUrl: 'https://github.com/YasserManouzi/StageEtu' 
    },
    { 
        id: 'project2', 
        cardTitle: t('project2_card_title'), 
        pageTitle: t('project2_page_title'), 
        description: t('project2_description'), 
        image: 'images/battleshipLogo.png', 
        images: [], // Tableau avec 1 seule image pour l'instant
        details: t('project2_details'), 
        repoUrl: 'https://github.com/YasserManouzi/Battleship' 
    },
    { 
        id: 'project3', 
        cardTitle: t('project3_card_title'), 
        pageTitle: t('project3_page_title'), 
        description: t('project3_description'), 
        image: 'images/logoGestionBanque.png', 
        images: [
            'images/imageGestionBanque.png',
            'images/imageGestionBanque2.png',
            'images/imageGestionBanque3.png',
            'images/imageGestionBanque4.png',
            'images/imageGestionBanque5.png',
        ], 
        details: t('project3_details'), 
        repoUrl: 'https://github.com/YasserManouzi/GestionBanque' 
    },
    { 
        id: 'project4', 
        cardTitle: t('project4_card_title'), 
        pageTitle: t('project4_page_title'), 
        description: t('project4_description'), 
        image: 'images/logoJeuDes.png', 
        images: [
            'images/imageDiceGame.png',
            'images/imageDiceGame2.png'
        
        ], 
        details: t('project4_details'),
        repoUrl: 'https://github.com/YasserManouzi/Dice-game' 
    },
];