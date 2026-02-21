// Sweden Odyssey — Random Events
// Dark humor Oregon Trail-style events

const Events = {
    // Scout commentary lines (meta-humor)
    scoutQuips: [
        // Originals
        "J'aurais pu être au Hellfest là...",
        "C'est normal que des gens meurent en camp scout ?",
        "Ma mère va me tuer... enfin si la montagne le fait pas avant",
        "On est censés faire du macramé, pas survivre à l'apocalypse",
        "Le chef a dit que c'était 'formateur'. Formateur de quoi ?",
        "Mes potes sont à Barcelone en ce moment...",
        "L'an prochain je fais les Éclaireurs de France",
        "C'est le dernier camp scout de ma vie",
        "On devrait écrire nos testaments ce soir",
        "Techniquement on peut appeler les secours hein ?",
        "Qui a dit que les limaces c'était pas comestible ?",
        "Si on meurt, c'est la faute de la carte.",
        "J'ai des ampoules sur mes ampoules.",
        "La Suède c'est beau mais ça monte.",
        "Ourson a raison pour une fois : je déteste tout.",
        "On pourrait faire demi-tour. Non ?",
        "Le prochain qui dit 'presque arrivés' je le pousse.",
        // Weather
        "C'est pas de la pluie, c'est de la haine liquide.",
        "Qui a demandé de la neige en JUILLET ?",
        "Le soleil de midi en Suède. Ça brûle. On ne nous a pas prévenus.",
        "La tempête a pris ma meilleure chaussette.",
        "Il pleut depuis 6h. Je commence à avoir des branchies.",
        // Food/hunger
        "Malamut a encore mangé double. Silence gêné.",
        "J'ai une barre de céréales depuis 3 jours. Je lui ai donné un prénom.",
        "Je donnerais tout pour une pizza. Une VRAIE pizza.",
        "Surikat a rationné les rations des rations. C'est légal ça ?",
        "On mange nos chaussures demain. Je le sens.",
        // Night/camp
        "Quelqu'un ronfle. On soupçonne Ocelot. Ocelot soupçonne l'ours.",
        "Il fait encore jour à minuit. Je deviens fou.",
        "Ma tente a des fuites. Techniquement c'est une piscine maintenant.",
        "Les étoiles sont belles. J'aimerais les voir depuis mon lit.",
        "Quelqu'un a mis des cailloux dans mon sac à dos. Personne n'avoue.",
        // Character-specific
        "Ourson a dit que c'était 'magnifique'. Il est peut-être fiévreux.",
        "Jaguaroundi a 'trouvé' trois barres de céréales. Elles viennent de nulle part.",
        "Ocelot a 'lu' la carte. On a marché 2h dans la mauvaise direction.",
        "Kana dit que ça va aller. Je commence à le croire. C'est inquiétant.",
        "Alpaga est devant depuis 6h. Alpaga ne s'arrête jamais. Alpaga est un phénomène.",
        // Post-death gallows humor
        "On garde son sac. C'est de la récup, pas du vol.",
        "C'est ce qu'on appelle 'alléger l'équipe'.",
        "La Suède reprend ce qu'elle donne.",
        // Location flavor
        "Le lac est beau. L'eau est froide. Les moustiques sont partout.",
        "La montagne est belle quand on la regarde depuis en bas.",
        "Les forêts suédoises n'ont pas de fin. Géographiquement parlant.",
        "Le sentier monte. Le sentier monte encore. Le sentier n'arrête pas de monter.",
    ],
    
    // Always pick and run one event (for phased travel)
    triggerForPhase(state, callback) {
        const eventPool = this.getEventPool(state.locationType);
        const event = eventPool[Math.floor(Math.random() * eventPool.length)];
        state.currentEvent = event;
        event.execute(callback);
    },

    // Rich banter exchanges — full dialog-box mini-scenes (no death, no resource change)
    richBanterExchanges: [
        {
            text: `EN MARCHE\n\nOurson : "Combien de km aujourd'hui ?"\nArgali : "Vingt-cinq. Peut-être trente."\nOurson : "Vingt-cinq. Peut-être trente. Et demain ?"\nArgali : "Pareil."\nOurson : "Et dans dix jours ?"\nArgali (longue pause) : "Pareil."\n\nOurson fixe l'horizon suédois qui ne change pas.\n"C'est beau, la Suède. Et vaste. Très vaste."`,
            speaker: 'Ourson'
        },
        {
            text: `PHILOSOPHIE DE ROUTE\n\nDingo, à voix haute en marchant : "Tu te demandes jamais si on est dans une histoire qu'on raconte plus tard ?"\nAlpaga : "On marche. C'est ça l'histoire."\nDingo : "Non mais... dans vingt ans. Est-ce qu'on se souviendra de chaque pas ?"\nAlpaga : "Je vais pas marcher en pensant à dans vingt ans. Je marche maintenant."\n\nLong silence.\n\nDingo : "Alpaga est un sage."\nAlpaga : "Alpaga a faim."`,
            speaker: 'Dingo'
        },
        {
            text: `MALAMUT\n\nMalamut : "C'est quoi le prochain repas ?"\nSurikat : "Dans deux heures."\nMalamut : "Et après ce repas ?"\nSurikat : "Le repas du soir."\nMalamut : "Et après le repas du soir ?"\nSurikat : "Le petit-déjeuner. De demain."\n\nMalamut réfléchit 8 secondes.\n\n"C'est acceptable."`,
            speaker: 'Malamut'
        },
        {
            text: `KANA ET OURSON\n\nKana : "T'as vu le ciel ce matin ?"\nOurson : "J'essaie de pas regarder en l'air quand je marche. Je trébuche."\nKana : "C'était orange et rose. Comme une aquarelle."\nOurson : "Mmh."\nKana : "Tu es touché, là."\nOurson : "Je suis pas touché."\nKana : "T'as presque souri."\nOurson : "C'est une crampe."`,
            speaker: 'Kana'
        },
        {
            text: `PAKA SUR LES VIKINGS\n\nPaka, sans introduction : "Les Vikings parcouraient cette route à pied. En armure. En portant des bateaux parfois."\n\nSilence de groupe.\n\nShikari : "En portant des bateaux ?"\nPaka : "Des drakkars. Ils les portaient entre les lacs."\nOcelot : "Pourquoi on n'a pas de drakkar ?"\nPaka : "On a construit un radeau."\nOcelot : "C'est... proche."`,
            speaker: 'Paka'
        },
        {
            text: `ARGALI NAVIGUE\n\nArgali s'arrête. Regarde le soleil. Regarde les arbres. Regarde sa montre. Regarde à nouveau le soleil.\n\nSurikat : "Problème ?"\nArgali : "Non. Juste... confirmer."\nSurikat : "On est dans la bonne direction ?"\nArgali (avec une confiance totale) : "Absolument."\n\nIl repart sans autre explication.\n\nDingo note dans son journal : "Argali navigue comme un GPS qui aurait de la personnalité."`,
            speaker: 'Argali'
        },
        {
            text: `MOUSTAK ET LES PIEDS\n\nMoustak regarde ses pieds en marchant.\n\nShikra : "Ça va ?"\nMoustak : "Je compte mes pas."\nShikra : "Depuis quand ?"\nMoustak : "Le kilomètre 47. J'en suis à 8 341."\nShikra : "...Pourquoi ?"\nMoustak (très sérieusement) : "Pour pas y penser."`,
            speaker: 'Moustak'
        },
        {
            text: `CORSAK ET LA GUITARE\n\nCorsak porte la guitare dans le dos depuis 6 jours. Elle pèse 2 kg.\n\nJaguaroundi : "Pourquoi tu gardes cette guitare ? Elle sert à rien le jour."\nCorsak : "Elle sert le soir."\nJaguaroundi : "On pourrait marcher plus vite sans."\nCorsak : "On pourrait survivre sans musique aussi. C'est pas une raison."\n\nPaka, depuis devant : "Corsak a raison."\nTout le monde est surpris que Paka ait dit ça.`,
            speaker: 'Corsak'
        },
        {
            text: `SHIKARI L'OPTIMISTE\n\nShikari : "On est au tiers du chemin !"\nArgali : "Presque."\nShikari : "C'est énorme !"\nOurson : "Ça veut dire qu'il en reste les deux tiers."\nShikari : "C'est le verre à moitié plein ou à moitié vide."\nOurson : "C'est un verre aux deux tiers vide."\nShikari : "Je vais marcher devant toi maintenant."`,
            speaker: 'Shikari'
        },
        {
            text: `ALPAGA\n\nAlpaga marche en tête depuis 4 heures.\n\nKana : "Alpaga, tu veux qu'on prenne la tête ?"\nAlpaga : "Non."\nKana : "T'es pas fatigué ?"\nAlpaga : "Si."\nKana : "Alors..."\nAlpaga : "Si je m'arrête je pense à mes pieds. Je préfère pas penser à mes pieds."\n\nKana réfléchit deux secondes.\n\n"C'est une méthode."`,
            speaker: 'Alpaga'
        },
        {
            text: `DINGO RACONTE\n\nDingo : "Dans mon journal j'ai noté que Shikari a trébuché 14 fois aujourd'hui."\nShikari : "C'est faux."\nDingo : "13 fois hier."\nShikari : "..."\nDingo : "7 fois avant-hier — c'était une bonne journée."\nShikari : "Pourquoi tu comptes ça ?"\nDingo : "Les historiens se souviennent des détails.\nShikari va bien. C'est ce qui compte."`,
            speaker: 'Dingo'
        },
        {
            text: `SURIKAT ET LES RATIONS\n\nSurikat fait les comptes à voix basse en marchant.\n\nKana : "Tu marmonnes depuis 20 minutes."\nSurikat : "Les rations. Les jours restants. La nourriture. Les km."\nKana : "Et ça donne ?\nSurikat (très long silence) : "Ça donne qu'on ne gaspille pas."\n\nKana : "C'est... rassurant ?\nSurikat : "C'est précis."`,
            speaker: 'Surikat'
        },
    ],

    // Non-blocking scout quip during travel — 25% rich dialog, 75% speech bubble
    triggerBanter(state, callback) {
        const scouts = state.party.filter(s => s.alive);
        if (scouts.length === 0) { callback(); return; }

        // 25% chance: rich full-dialog banter exchange (needs a click to dismiss)
        if (Math.random() < 0.25 && this.richBanterExchanges.length > 0) {
            const exchange = this.richBanterExchanges[Math.floor(Math.random() * this.richBanterExchanges.length)];
            UI.showText(
                exchange.text,
                [{ text: 'Continuer la marche', action: callback }],
                null,
                exchange.speaker ? { speaker: exchange.speaker } : {}
            );
            return;
        }

        // 75%: classic speech bubble — increased to 5000ms so it's actually readable
        const quip = this.scoutQuips[Math.floor(Math.random() * this.scoutQuips.length)];
        const speaker = scouts[Math.floor(Math.random() * scouts.length)];
        UI.showSpeechBubble(speaker.name, quip, 5000);
        setTimeout(callback, 5100);
    },

    // Small non-modal moment (e.g. butterfly, good weather) — quick resource + continue
    triggerSmall(state, callback) {
        const small = [
            // Originals
            () => { Game.modifyResource('morale', 4); Game.addJournalEntry('Papillon rare aperçu. Petit bonheur.'); UI.showSpeechBubble('Kana', 'Regardez ! Un papillon bleu !', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 3); UI.showSpeechBubble('Argali', 'Le sentier est propre aujourd\'hui.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('energy', 2); UI.showSpeechBubble('Ourson', 'Une pause de 30 secondes. Rien de plus.', 3000); setTimeout(callback, 3100); },
            // New micro-moments
            () => { Game.modifyResource('morale', 5); Game.addJournalEntry('Arc-en-ciel après la pluie.'); UI.showSpeechBubble('Kana', 'L\'arc-en-ciel... après toute cette pluie. Ça valait le coup.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 3); UI.showSpeechBubble('Dingo', 'Silence parfait. Vingt scouts. Zéro bruit. C\'est rare ça.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 2); Game.addJournalEntry('Pierre gravée de 1943 trouvée sur le sentier.'); UI.showSpeechBubble('Dingo', 'Initiales gravées... 1943. Quelqu\'un est passé ici avant nous.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 4); Game.addJournalEntry('Kana a lu la carte correctement. Stupéfaction générale.'); UI.showSpeechBubble('Kana', 'J\'ai... trouvé notre position. On est exactement où je pensais.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 5); Game.addJournalEntry('Ocelot : 7 ricochets consécutifs sur le lac.'); UI.showSpeechBubble('Ocelot', 'SEPT ! Vous avez compté ? SEPT ricochets !', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 6); Game.addJournalEntry('Brume du matin sur la vallée. Montagnes révélées.'); UI.showSpeechBubble('Argali', 'Regardez. La brume se lève. Les sommets... ils étaient là tout ce temps.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('energy', 3); Game.addJournalEntry('Grand tétras explosé du buisson. Adrénaline collective.'); UI.showSpeechBubble('Shikari', 'MON CŒUR. C\'était quoi ce bruit — c\'était un oiseau ??', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 8); Game.addJournalEntry('Jaguaroundi a donné sa dernière barre énergétique. Personne n\'a rien dit.'); UI.showSpeechBubble('Dingo', 'Jaguaroundi vient de donner sa dernière ration à Moustak. Sans rien dire. On a tous vu.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('food', 2); Game.addJournalEntry('Fraises des bois trouvées sur le chemin.'); UI.showSpeechBubble('Shikari', 'Des fraises sauvages. PARTOUT. Quelqu\'un attrape un sachet — vite. +2 kg !', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 5); Game.addJournalEntry('Le groupe a spontanément chanté. Personne ne sait comment c\'est arrivé.'); UI.showSpeechBubble('Kana', 'Attendez... on est tous en train de chanter. Comment c\'est arrivé ?', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 4); Game.addJournalEntry('Ourson a complimenté la navigation de Kana. Le groupe s\'est arrêté.'); UI.showSpeechBubble('Ourson', 'Kana... t\'as bien navigué aujourd\'hui.', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('morale', 4); Game.addJournalEntry('Cascade entendue avant d\'être vue.'); UI.showSpeechBubble('Alpaga', 'Vous entendez ça ? Une cascade. Elle est quelque part devant...', 3000); setTimeout(callback, 3100); },
            () => { Game.modifyResource('energy', 3); Game.addJournalEntry('Emplacement de camp parfaitement plat trouvé.'); UI.showSpeechBubble('Surikat', 'Sol plat. Vent nul. Protection des arbres. Ce camp est... parfait.', 3000); setTimeout(callback, 3100); },
        ];
        small[Math.floor(Math.random() * small.length)]();
    },
    
    getEventPool(locationType) {
        // Infection only fires if someone already has a blister
        const hasActiveBlister = Game.state.party.some(s => s.alive && s.conditions &&
            s.conditions.some(c => typeof c === 'object' && c.id === 'blister'));
        // Fever scout only from Day 4 onward
        const lateGame = Game.state.day >= 4;

        const generic = [
            this.eventMooseOnTrail,
            this.eventStorm,
            this.eventBerries,
            this.eventTwistedAnkle,
            this.eventBlister,
            this.eventAuroraBorealis,
            this.eventHomesickness,
            this.eventGearFailure,
            this.eventFika,
            this.eventMapDebate,
            this.eventGuitarSession,
            this.eventBrokenBoot,
            this.eventLostScout,
            this.eventIllness,
            this.eventQuarrel,
            this.eventShareFoodStranger,
            this.eventTrailMagic,
            this.eventWildlifeSighting,
            this.eventMidnightSun,
            this.eventKnifeLost,
            this.eventMorningDew,
            ...(hasActiveBlister ? [this.eventInfection] : []),
            ...(lateGame ? [this.eventFeverScout] : []),
        ];

        const noRope      = !Game.hasItem('Corde parachute');
        const noHerbs     = !Game.hasItem('Plantes médicinales');
        const noGoodKit   = !Game.state.inventory.some(i => i.name.includes('Trousse') && i.condition === 'Bon');
        const noStick     = !Game.hasItem('Bout de bois');

        const wilderness = [
            this.eventBearTracks,
            this.eventLostInForest,
            this.eventMushrooms,
            this.eventOldCabin,
            this.eventBogCrossing,
            this.eventSamiReindeer,
            this.eventBadWater,
            this.eventMosquitos,
            this.eventAllemansratten,
            this.eventBlueberryField,
            this.eventKneeInjury,
            // Economy substitutes — appear conditionally
            ...(noRope && noStick ? [this.eventFoundStick, this.eventFoundStick] : []),  // double weight if no rope at all
            ...(noHerbs && noGoodKit ? [this.eventFoundHerbs, this.eventFoundHerbs] : []),
            ...generic
        ];

        const mountain = [
            this.eventSnowCrossing,
            this.eventReindeerStampede,
            this.eventViewpoint,
            this.eventNorwayGlimpse,
            this.eventWildflowers,
            this.eventStreamCrossing,
            this.eventFrostbite,
            this.eventLandslide,
            this.eventWolfTracks,
            this.eventFoggedIn,
            this.eventColdSnap,
            this.eventKneeInjury,
            // Economy substitutes — appear conditionally
            ...(noRope && noStick ? [this.eventFoundStick] : []),
            ...(!Game.state.walletFound ? [this.eventFoundWallet] : []),
            ...generic
        ];

        const lake = [
            this.eventRiverCrossing,
            this.eventRaftBuild,
            this.eventFisherman,
            this.eventStreamCrossing,
            this.eventHypothermia,
            this.eventBadWater,
            this.eventMosquitos,
            // Economy income — one-time fish sale
            ...(!Game.state.fishSold ? [this.eventFishSale] : []),
            ...generic
        ];

        const town = [
            this.eventSaunaInvite,
            this.eventFika,
            this.eventTrailMagic,
            this.eventShareFoodStranger,
            this.eventQuarrel,
            this.eventHomesickness,
            this.eventGuitarSession,
            this.eventMorningDew,
            ...generic
        ];

        if (locationType === 'wilderness') return wilderness;
        if (locationType === 'mountain')   return mountain;
        if (locationType === 'lake')       return lake;
        if (locationType === 'town')       return town;

        return generic;
    },
    
    // EVENT: Moose on trail
    eventMooseOnTrail: {
        execute(callback) {
            UI.showText(
                `ÉLAN SUR LE SENTIER\n\nUn élan massif bloque le chemin. Il ne bouge pas. Il vous regarde.\n\nPaka : "C'est... très gros."`,
                [
                    { text: 'Attendre qu\'il parte (temps perdu)', action: () => Events.mooseWait(callback) },
                    { text: 'Contourner (perte d\'énergie)', action: () => Events.mooseDetour(callback) },
                    { text: 'Faire du bruit pour l\'effrayer', action: () => Events.mooseScare(callback) }
                ]
            );
        }
    },
    
    mooseWait(callback) {
        Game.modifyResource('energy', -5);
        Game.addJournalEntry('Un élan a bloqué le sentier. Attente de 2 heures.');
        UI.showText(
            `Le groupe attend. Et attend. L'élan mange tranquillement.\n\nAprès 2 heures, il part. -5 énergie.`,
            [{ text: 'Continuer', action: callback }]
        );
    },
    
    mooseDetour(callback) {
        Game.modifyResource('energy', -10);
        Game.addJournalEntry('Détour pour éviter l\'élan.');
        UI.showText(
            `Le groupe fait un large détour. -10 énergie.\n\nOurson : "Pourquoi on fait pas juste demi-tour ?"`,
            [{ text: 'Continuer', action: callback }]
        );
    },
    
    mooseScare(callback) {
        if (Math.random() < 0.7) {
            Game.addJournalEntry('L\'élan a fui. Succès.');
            UI.showText(
                `Le groupe crie, agite les bras. L'élan regarde, réfléchit, puis s'en va lentement.\n\nKana : "On est des guerriers !"`,
                [{ text: 'Continuer', action: callback }]
            );
        } else {
            const victim = Game.killScout('L\'élan n\'a pas apprécié le bruit.');
            if (victim) {
                Game.modifyResource('morale', -20);
                UI.showText(
                    `Le groupe crie. L'élan charge.\n\n${victim} était au mauvais endroit.\n\nLa nature est indifférente.`,
                    [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },
    
    // EVENT: Storm
    eventStorm: {
        execute(callback) {
            UI.showText(
                `LA TEMPÊTE FRAPPE\n\nLe ciel s'assombrit. Le vent hurle. La pluie s'abat comme un rideau d'acier.\n\nSurikat : "On s'abrite ou on continue ?"`,
                [
                    { text: 'S\'abriter (temps perdu, safe)', action: () => Events.stormShelter(callback) },
                    { text: 'Continuer sous la pluie (risqué)', action: () => Events.stormContinue(callback) }
                ]
            );
        }
    },
    
    stormShelter(callback) {
        Game.modifyResource('energy', -5);
        Game.addJournalEntry('Abri sous la tempête. Sage décision.');
        UI.showText(
            `Le groupe trouve un abri sous les arbres. Mouillés, mais sains et saufs.\n\nKana chante une chanson. +5 moral.`,
            [{ text: 'Continuer', action: () => { Game.modifyResource('morale', 5); callback(); } }]
        );
    },
    
    stormContinue(callback) {
        if (Math.random() < 0.5) {
            Game.modifyResource('energy', -15);
            Game.modifyResource('morale', -10);
            Game.addJournalEntry('Marche sous la tempête. Épuisant.');
            UI.showText(
                `Le groupe avance sous la pluie battante. Chaque pas est une épreuve.\n\n-15 énergie, -10 moral.\n\nOurson : "Je déteste tout."`,
                [{ text: 'Continuer', action: callback }]
            );
        } else {
            const victim = Game.killScout('La montagne était glissante.');
            if (victim) {
                Game.modifyResource('morale', -15);
                UI.showText(
                    `${victim} glisse sur une pierre mouillée.\n\nLa chute est longue.\n\nLa montagne était indifférente.`,
                    [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },
    
    // EVENT: Wild berries
    eventBerries: {
        execute(callback) {
            UI.showText(
                `MYRTILLES SAUVAGES !\n\nShikari trouve des baies. Beaucoup de baies. Elles sont bleues, appétissantes.\n\nShikari : "On peut les manger, non ?"`,
                [
                    { text: 'Manger les baies (risqué)', action: () => Events.berriesEat(callback) },
                    { text: 'Ignorer les baies (safe)', action: () => Events.berriesIgnore(callback) }
                ]
            );
        }
    },
    
    berriesEat(callback) {
        if (Math.random() < 0.6) {
            Game.modifyResource('food', 4);
            Game.modifyResource('morale', 8);
            Game.addJournalEntry('Festin de myrtilles sauvages.');
            UI.showText(
                `Ce sont bien des myrtilles ! Le groupe se régale. +4 kg, +8 moral.\n\nShikari : "J'ai un talent !"`,
                [{ text: 'Continuer', action: callback }]
            );
        } else {
            const victim = Game.killScout('Ce n\'étaient pas des myrtilles.');
            if (victim) {
                Game.modifyResource('morale', -18);
                UI.showText(
                    `${victim} mange en premier. Quelque chose n'allait pas.\n\n${victim} faisait confiance aux baies. Les baies ne l'ont pas épargné.\n\nShikari pleure.`,
                    [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },
    
    berriesIgnore(callback) {
        Game.modifyResource('morale', -3);
        UI.showText(
            `"On ne prend pas de risques," dit Paka. Le groupe passe son chemin.\n\nShikari boude. -3 moral.`,
            [{ text: 'Continuer', action: callback }]
        );
    },
    
    // EVENT: Twisted ankle — persistent condition system
    eventTwistedAnkle: {
        execute(callback) {
            const alive = Game.state.party.filter(s => s.alive);
            const victim = alive.find(s => s.name === 'Moustak') || alive[Math.floor(Math.random() * alive.length)];
            if (!victim) { callback(); return; }
            const hasKit   = Game.hasItem('Trousse premiers soins');
            const hasHerbs = Game.hasItem('Plantes médicinales');
            UI.showText(
                `CHEVILLE TORDUE — ${victim.name.toUpperCase()}\n\n${victim.name} glisse sur une racine cachée sous les feuilles.\nUn craquement. Un cri court. Sa cheville est enflée.\n\n${victim.name} : "Je peux continuer..."\nSurikat examine : "Modérément. Ça dépend de comment vous gérez ça."\n\nSans soin, ça va s'aggraver. Chaque km coûtera plus cher.`,
                [
                    hasKit ? {
                        text: `💊 Soigner avec la trousse (100% — traitement immédiat)`,
                        action: () => {
                            Game.damageItem('Trousse premiers soins');
                            Game.addJournalEntry(`${victim.name} : cheville soignée avec la trousse. Aucune séquelle.`);
                            UI.addEventLog(`${victim.name} : 🦵 cheville soignée ✓`, 'health');
                            UI.showText(
                                `SOIGNÉ\n\nBandage serré. Anti-inflammatoires. ${victim.name} reprend la marche normalement.\n\nSurikat : "C'est exactement pour ça qu'on a une trousse."\n\nAucune condition ajoutée. Trousse partiellement utilisée.`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        }
                    } : {
                        text: `💊 Trousse premiers soins (pas disponible ✗)`,
                        action: () => Events.eventTwistedAnkle.execute(callback)
                    },
                    hasHerbs ? {
                        text: `🌿 Plantes médicinales d'Argali (50% de chance — effet partiel)`,
                        action: () => {
                            Game.damageItem('Plantes médicinales');
                            if (Math.random() < 0.5) {
                                Game.addCondition(victim.name, 'twisted_ankle', 'mild');
                                Game.addJournalEntry(`${victim.name} : plantes appliquées sur la cheville. Réduction partielle. [🦵 Cheville légère]`);
                                UI.showText(
                                    `SOIN PARTIEL\n\nArgali écrase les feuilles et les applique sur la cheville enflée.\n"En Mongolie, on utilise ça depuis des siècles."\n${victim.name} winces mais acquiesce.\n\n50% de chance — et ça a marché. Partiellement.\n\n[🦵 Cheville tordue légère — condition réduite]\nPlantes utilisées.`,
                                    [{ text: 'Continuer', action: callback }]
                                );
                            } else {
                                Game.addCondition(victim.name, 'twisted_ankle', 'moderate');
                                Game.addJournalEntry(`${victim.name} : plantes sans effet. Cheville toujours enflée. [🦵 Cheville modérée]`);
                                UI.showText(
                                    `SANS EFFET\n\nArgali applique les plantes soigneusement.\n\nCinq minutes. Dix minutes.\n\n${victim.name} : "...Ça change rien."\nArgali (honnête) : "50% de chances. On était dans les mauvais 50%."\n\n[🦵 Cheville tordue modérée — plantes épuisées, aucune amélioration]\n\n⚑ Une trousse médicale aurait garanti 100% de succès.`,
                                    [{ text: 'Continuer', action: callback }]
                                );
                            }
                        }
                    } : null,
                    {
                        text: `🤝 Porter ${victim.name} à tour de rôle (épuisant)`,
                        action: () => {
                            Game.addCondition(victim.name, 'twisted_ankle', 'mild');
                            Game.modifyResource('energy', -20);
                            Game.modifyResource('morale', 10);
                            Game.addJournalEntry(`${victim.name} porté en relais. Épuisant. [🦵 Cheville tordue légère]`);
                            UI.showText(
                                `SOLIDARITÉ\n\nShikra et Ocelot portent ${victim.name} à tour de rôle.\n\nC'est épuisant. Mais personne ne se plaint.\n\n${victim.name} : "Merci. Je vous revaudrai ça."\n\n[🦵 Cheville tordue légère sur ${victim.name} — surveillez son évolution]\n−20 énergie · +10 moral`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        }
                    },
                    {
                        text: `🪡 Bander sommairement avec un chiffon`,
                        action: () => {
                            Game.addCondition(victim.name, 'twisted_ankle', 'moderate');
                            Game.modifyResource('energy', -8);
                            Game.addJournalEntry(`${victim.name} : cheville bandée grossièrement. [🦵 Cheville tordue modérée]`);
                            UI.showText(
                                `BANDAGE DE FORTUNE\n\nUn chiffon propre, serré fort.\n\n${victim.name} peut marcher mais boite.\n\nArgali : "Ça va tenir."\n${victim.name} : "Pour combien de temps ?"\nArgali (pause) : "Un moment."\n\n[🦵 Cheville tordue modérée sur ${victim.name}]\n−8 énergie`,
                                [{ text: 'Continuer (en boitant)', action: callback }]
                            );
                        }
                    },
                    {
                        text: `💪 Continuer coûte que coûte (${victim.name} "est solide")`,
                        action: () => {
                            Game.addCondition(victim.name, 'twisted_ankle', 'severe');
                            Game.modifyResource('morale', -8);
                            Game.addJournalEntry(`${victim.name} : cheville non soignée. Marche forcée. [🦵 Cheville tordue sévère]`);
                            UI.showText(
                                `ENTÊTEMENT\n\n${victim.name} repart sans aide.\n\nÀ chaque pas, une grimace qu'il cache.\n\nDingo dans son journal : "${victim.name} marche comme si de rien n'était. Ce n'est pas de la force. C'est de la fierté mal placée."\n\n[🦵 Cheville tordue sévère sur ${victim.name} — risque d'aggravation élevé]\n−8 moral`,
                                [{ text: 'Continuer (en souffrant)', action: callback }]
                            );
                        }
                    },
                ].filter(Boolean)
            );
        }
    },
    
    // EVENT: Blister — full persistent condition event
    eventBlister: {
        execute(callback) {
            const alive = Game.state.party.filter(s => s.alive && !Game.hasCondition(s.name, 'blister'));
            const victim = alive[Math.floor(Math.random() * alive.length)];
            if (!victim) { callback(); return; }
            const hasKit = Game.hasItem('Trousse premiers soins');
            const hasBootKit = Game.hasItem('Kit réparation bottes');
            Game.addCondition(victim.name, 'blister', 'mild');
            UI.showText(
                `AMPOULE PERCÉE — ${victim.name.toUpperCase()}\n\n${victim.name} s'arrête et enlève sa chaussure.\n\nL'ampoule a percé. Peau à vif. Douloureux à regarder.\n\n${victim.name} : "C'est rien." (C'est quelque chose.)\n\nSans soin, ça peut s'infecter en 2-3 jours.`,
                [
                    hasKit ? {
                        text: '💊 Trousse premiers soins (guérison rapide)',
                        action: () => {
                            Game.treatCondition(victim.name, 'blister');
                            Game.addJournalEntry(`${victim.name} : ampoule soignée. Aucune séquelle.`);
                            UI.showText(
                                `SOIGNÉ\n\nAntiseptique. Bandage. Fait en 3 minutes.\n\n${victim.name} reprend la marche sans boiter.\n\nKana : "C'est pour ça qu'on a une trousse."\n\nCondition supprimée.`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        }
                    } : null,
                    hasBootKit ? {
                        text: '🥾 Kit réparation bottes (pansement adapté)',
                        action: () => {
                            // Downgrade condition — boot kit improves healing
                            const cond = victim.conditions.find(c => typeof c === 'object' && c.id === 'blister');
                            if (cond) { cond.severity = 'mild'; cond.daysActive = 0; }
                            Game.addJournalEntry(`${victim.name} : ampoule traitée avec le kit bottes.`);
                            UI.showText(
                                `KIT BOTTES\n\nLe kit contient un patch autocollant parfait pour les ampoules.\n\nPas aussi bien que la trousse médicale, mais solide.\n\n${victim.name} peut marcher normalement ce soir.\n\n[🔴 Ampoule légère — probabilité de guérison améliorée]`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        }
                    } : null,
                    {
                        text: '🪡 Crever à l\'aiguille et bander (risqué)',
                        action: () => {
                            if (Math.random() < 0.65) {
                                Game.addJournalEntry(`${victim.name} : ampoule percée à l'aiguille. Ça a l'air de tenir.`);
                                UI.showText(
                                    `MÉTHODE BRUTALE\n\nÇa fait mal. Très mal. Le groupe grimace en regardant.\n\n${victim.name} serre les dents et repart.\n\n[🔴 Ampoule légère — légère amélioration]`,
                                    [{ text: 'Continuer (en grimaçant)', action: callback }]
                                );
                            } else {
                                const cond = victim.conditions.find(c => typeof c === 'object' && c.id === 'blister');
                                if (cond) cond.severity = 'moderate';
                                Game.addJournalEntry(`${victim.name} : ampoule mal percée. Ça s'aggrave.`);
                                UI.showText(
                                    `MAL FAIT\n\nMauvaise stérilisation. La plaie s'infecte un peu.\n\nÇa fait encore plus mal qu'avant.\n\n[🔴 Ampoule modérée — aggravée par l'intervention]`,
                                    [{ text: 'Continuer (pire qu\'avant)', action: callback }]
                                );
                            }
                        }
                    },
                    {
                        text: '💪 Ignorer et continuer',
                        action: () => {
                            Game.modifyResource('morale', -3);
                            Game.addJournalEntry(`${victim.name} : ampoule ignorée. À surveiller.`);
                            UI.showText(
                                `IGNORÉ\n\n${victim.name} remet sa chaussure.\n\nDingo note quelque chose.\n"${victim.name}. Ampoule. Pas soignée. Jour ${Game.state.day}. Note pour plus tard."\n\n[🔴 Ampoule légère — sans soin, risque de s'aggraver]\n−3 moral`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        }
                    },
                ].filter(Boolean)
            );
        }
    },

    // EVENT: Knee injury — serious condition, long-term malus
    eventKneeInjury: {
        execute(callback) {
            const alive = Game.state.party.filter(s => s.alive);
            const victim = alive.find(s => s.name === 'Shikra') || alive[Math.floor(Math.random() * alive.length)];
            if (!victim) { callback(); return; }
            const hasKit = Game.hasItem('Trousse premiers soins');
            Game.addCondition(victim.name, 'knee_injury', 'moderate');
            UI.showText(
                `GENOU BLESSÉ — ${victim.name.toUpperCase()}\n\n${victim.name} descend une pente rocheuse trop vite.\nUn glissement. Un craquement.\n\n${victim.name} : "Mon genou... je peux pas plier la jambe normalement."\n\nSurikat s'agenouille et examine.\n"Entorse sévère. Pas cassé mais... difficile."\n\nSans traitement, le groupe ralentit. Chaque jour.`,
                [
                    hasKit ? {
                        text: '💊 Trousse premiers soins (attelle + anti-douleurs)',
                        action: () => {
                            Game.treatCondition(victim.name, 'knee_injury');
                            // Downgrade to mild after treatment
                            Game.addCondition(victim.name, 'knee_injury', 'mild');
                            Game.addJournalEntry(`${victim.name} : genou traité avec la trousse. Entorse stabilisée.`);
                            UI.showText(
                                `TRAITEMENT D'URGENCE\n\nAttelle de fortune. Anti-inflammatoires. Bandage serré.\n\n${victim.name} teste son genou. Il grimace mais tient.\n"Je peux marcher. Lentement."\n\nLa trousse est abîmée. Mais ${victim.name} marche.\n\n[🦴 Genou blessé léger — peut marcher, moins vite]\nTrousse utilisée`,
                                [{ text: 'Repartir ensemble', action: callback }]
                            );
                        }
                    } : null,
                    {
                        text: '🪵 Canne de fortune (branche taillée)',
                        action: () => {
                            Game.modifyResource('energy', -12);
                            Game.addJournalEntry(`${victim.name} : genou blessé. Marche avec une canne de fortune.`);
                            UI.showText(
                                `CANNE DE FORTUNE\n\nPaka taille une branche en 5 minutes.\n\n${victim.name} l'essaie. Ça aide un peu.\nLe groupe avance plus lentement.\n\n[🦴 Genou blessé modéré — −17% vitesse groupe]\n−12 énergie (aide au transport)`,
                                [{ text: 'Continuer (plus lentement)', action: callback }]
                            );
                        }
                    },
                    {
                        text: '🏃 Continuer coûte que coûte',
                        action: () => {
                            const cond = victim.conditions.find(c => typeof c === 'object' && c.id === 'knee_injury');
                            if (cond) cond.severity = 'severe';
                            Game.modifyResource('morale', -10);
                            Game.addJournalEntry(`${victim.name} : genou forcé. Condition sévère. Mauvaise décision.`);
                            UI.showText(
                                `ENTÊTEMENT DOULOUREUX\n\n${victim.name} repart sans aide.\n\nChaque pas est visible sur son visage.\n\nArgali, à voix basse : "Il va se blesser encore plus."\n\n[🦴 Genou blessé sévère — −24% vitesse groupe, risque critique élevé]\n−10 moral`,
                                [{ text: 'Continuer (en souffrant)', action: callback }]
                            );
                        }
                    },
                ].filter(Boolean)
            );
        }
    },

    // EVENT: Infection — triggered by untreated blister, lethal without medkit
    eventInfection: {
        execute(callback) {
            const victim = Game.getAffectedScout('blister') || Game.getAffectedScout('infection');
            const targetName = victim ? victim.name : (Game.state.party.filter(s => s.alive)[0]?.name || 'Moustak');
            Game.removeCondition(targetName, 'blister');
            Game.addCondition(targetName, 'infection', 'mild');
            const hasKit = Game.hasItem('Trousse premiers soins');
            UI.showText(
                `INFECTION — ${targetName.toUpperCase()}\n\n${targetName} montre son pied ce matin.\nL'ampoule est rouge. Chaude. Gonflée.\n\nKana : "C'est... ça s'est infecté."\nSurikat : "Combien de temps ?"\n${targetName} : "Quelques jours. Je pensais que ça passerait."\n\nUne infection non traitée peut devenir fatale en 2-3 jours.\nAvec une trousse médicale : guérissable.`,
                [
                    hasKit ? {
                        text: '💊 Trousse premiers soins (antibiotiques)',
                        action: () => {
                            Game.treatCondition(targetName, 'infection');
                            Game.addJournalEntry(`${targetName} : infection soignée avec la trousse. Juste à temps.`);
                            UI.showText(
                                `SOIGNÉ — JUSTE À TEMPS\n\nAntiseptique. Bandage propre. Anti-infectieux.\n\n${targetName} grimace mais la couleur revient dans ses joues.\n\nSurikat : "Si on avait attendu encore un jour..."\n\nIl ne finit pas sa phrase. Tout le monde a compris.\n\nCondition supprimée. Trousse utilisée.`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        }
                    } : null,
                    {
                        text: '💧 Eau bouillie et linge propre (insuffisant)',
                        action: () => {
                            // Slows worsening but doesn't cure
                            const cond = Game.state.party.find(s => s.name === targetName)?.conditions
                                .find(c => typeof c === 'object' && c.id === 'infection');
                            if (cond) { cond.worsenSlowed = true; } // custom flag
                            Game.addJournalEntry(`${targetName} : infection partiellement nettoyée. Insuffisant sans antibiotiques.`);
                            UI.showText(
                                `SOINS PARTIELS\n\nVous nettoyez la plaie avec de l'eau bouillie.\n\nC'est mieux que rien. Mais ce n'est pas suffisant.\n\n${targetName} va un peu mieux ce soir.\nMais demain matin, l'infection sera encore là.\n\nSans trousse médicale, le risque reste entier.`,
                                [{ text: 'Continuer (inquiets)', action: callback }]
                            );
                        }
                    },
                    {
                        text: '⚠ Continuer sans traitement',
                        action: () => {
                            Game.modifyResource('morale', -8);
                            Game.addJournalEntry(`${targetName} : infection ignorée. Danger réel dans 1-2 jours.`);
                            UI.showText(
                                `SANS TRAITEMENT\n\n${targetName} remet sa chaussure.\n\nDingo dans son journal :\n"Infection sur ${targetName}. Pas de trousse. Pas d'antibiotiques."\n\nPuis, après une pause :\n"On espère que ça passe."\n\nÇa ne passe généralement pas.\n\n[🤒 Infection légère — CRITIQUE dans 1-2 jours sans soin]\n−8 moral`,
                                [{ text: 'Continuer (avec peur)', action: callback }]
                            );
                        }
                    },
                ].filter(Boolean)
            );
        }
    },

    // EVENT: Fever scout — random scout, death in 2 days without medkit
    eventFeverScout: {
        execute(callback) {
            const alive = Game.state.party.filter(s => s.alive && !Game.hasCondition(s.name, 'fever'));
            const victim = alive[Math.floor(Math.random() * alive.length)];
            if (!victim) { callback(); return; }
            Game.addCondition(victim.name, 'fever', 'mild');
            const hasKit = Game.hasItem('Trousse premiers soins');
            UI.showText(
                `FIÈVRE AU CAMP\n\n${victim.name} ne mange pas ce soir.\nIl tremble légèrement en s'asseyant près du feu.\n\nKana pose la main sur son front.\n"Il est brûlant."\n\n${victim.name} : "J'ai froid."\nKana : "Tu as de la fièvre."\n${victim.name} : "Non."\nKana : "Si."\n\nUne fièvre non traitée peut tuer en 2-3 jours.`,
                [
                    hasKit ? {
                        text: '💊 Trousse premiers soins (antipyrétiques)',
                        action: () => {
                            Game.treatCondition(victim.name, 'fever');
                            Game.addJournalEntry(`${victim.name} : fièvre traitée avec la trousse. Reprise normale.`);
                            UI.showText(
                                `FIÈVRE SOIGNÉE\n\nAnti-fièvre. Hydratation. Repos forcé ce soir.\n\n${victim.name} transpire toute la nuit.\n\nLe matin : température normale. Visage fatigué mais lucide.\n\n"Merci," dit-il simplement.\n\nCondition supprimée.`,
                                [{ text: 'Continuer', action: callback }]
                            );
                        }
                    } : null,
                    {
                        text: '🛌 Repos forcé (halte — perd une demi-journée)',
                        action: () => {
                            Game.modifyResource('energy', -15);
                            const cond = victim.conditions.find(c => typeof c === 'object' && c.id === 'fever');
                            // Slows but doesn't stop progression without medkit
                            Game.addJournalEntry(`${victim.name} : repos forcé pour fièvre. Ça aide un peu sans suffire.`);
                            UI.showText(
                                `REPOS FORCÉ\n\nLe groupe s'arrête deux heures.\n\n${victim.name} dort. La fièvre descend un peu.\n\nMais sans antipyrétiques, elle revient dans la nuit.\n\nSurikat : "Il lui faut une trousse médicale. C'est clair."\n\n[🌡 Fièvre légère — progression ralentie mais non stoppée]\n−15 énergie`,
                                [{ text: 'Repartir', action: callback }]
                            );
                        }
                    },
                    {
                        text: `⚠ Continuer (${victim.name} "tient le coup")`,
                        action: () => {
                            const cond = victim.conditions.find(c => typeof c === 'object' && c.id === 'fever');
                            if (cond) cond.severity = 'moderate';
                            Game.modifyResource('morale', -10);
                            Game.addJournalEntry(`${victim.name} : fièvre ignorée. Condition modérée. Risque élevé.`);
                            UI.showText(
                                `IGNORÉ\n\nLe groupe repart.\n\n${victim.name} suit. Difficilement.\n\nOurson, à voix basse : "Il est pas bien."\nArgali : "Je sais."\n\nLa nuit sera longue.\n\n[🌡 Fièvre modérée — risque critique dans 1-2 jours sans soin]\n−10 moral`,
                                [{ text: 'Continuer (inquiets)', action: callback }]
                            );
                        }
                    },
                ].filter(Boolean)
            );
        }
    },

    // EVENT: Aurora Borealis
    eventAuroraBorealis: {
        execute(callback) {
            Game.modifyResource('morale', 15);
            Game.addJournalEntry('Aurores boréales dans le ciel nocturne. Magnifique.');
            UI.showText(
                `AURORES BORÉALES\n\nLe ciel s'embrase. Vert, violet, dansant.\n\nLe groupe s'arrête, bouche bée. Personne ne parle.\n\nUn moment de beauté pure dans le carnage.\n\n+15 moral.`,
                [{ text: 'Continuer', action: callback }]
            );
        }
    },
    
    // EVENT: Bear tracks
    eventBearTracks: {
        execute(callback) {
            UI.showText(
                `TRACES D'OURS\n\nArgali s'arrête. Traces fraîches dans la boue. Très grosses. Très fraîches.\n\nArgali : "...on change de route ?"`,
                [
                    { text: 'Détour (safe mais lent)', action: () => Events.bearDetour(callback) },
                    { text: 'Continuer prudemment', action: () => Events.bearContinue(callback) }
                ]
            );
        }
    },
    
    bearDetour(callback) {
        Game.modifyResource('energy', -12);
        Game.addJournalEntry('Détour pour éviter l\'ours. Sage décision.');
        UI.showText(
            `Le groupe fait un large détour. Pas d'ours rencontré.\n\n-12 énergie.\n\nPaka : "On est vivants. C'est ce qui compte."`,
            [{ text: 'Continuer', action: callback }]
        );
    },
    
    bearContinue(callback) {
        if (Math.random() < 0.4) {
            const victim = Game.killScout('L\'ours n\'était pas une métaphore.');
            const victim2 = Math.random() < 0.3 ? Game.killScout('L\'ours avait faim.') : null;
            
            if (victim) {
                Game.modifyResource('morale', -25);
                let text = `L'ours était là.\n\n${victim} n'a pas eu le temps de courir.`;
                if (victim2) text += `\n\n${victim2} non plus.`;
                text += '\n\nL\'ours n\'était pas une métaphore.';
                
                UI.showText(text, [{ text: 'Fuir', action: () => Events.showQuip(callback) }]);
            } else {
                callback();
            }
        } else {
            Game.addJournalEntry('Traces d\'ours aperçues, mais pas d\'ours.');
            UI.showText(
                `Le groupe avance en silence. Les traces sont là, mais pas d'ours.\n\nOcelot : "Peut-être qu'il est végétarien ?"`,
                [{ text: 'Continuer', action: callback }]
            );
        }
    },
    
    // EVENT: River crossing
    eventRiverCrossing: {
        execute(callback) {
            const hasRope  = Game.hasItem('Corde parachute');
            const hasStick = Game.hasItem('Bout de bois');
            const choices  = [];

            if (hasRope) {
                choices.push({ text: '🪢 Tendre la corde en travers (0% risque)', action: () => Events.riverRope(callback) });
            }
            if (!hasRope && hasStick) {
                choices.push({ text: '🪵 Traverser avec le bout de bois comme appui (50% risque)', action: () => Events.riverFordStick(callback) });
            }
            choices.push({ text: 'Traverser à gué sans équipement (75% risque de mort)', action: () => Events.riverFord(callback) });
            choices.push({ text: 'Chercher un pont en amont (−15 énergie, sûr)', action: () => Events.riverBridge(callback) });

            const dangerNote = hasRope
                ? '\n\nSurikat : "La corde. On la tend maintenant."'
                : hasStick
                    ? '\n\n⚠ Pas de corde. Le bout de bois peut aider — mais à 50% seulement.\nSurikat : "Ce n\'est pas idéal. Mais c\'est ce qu\'on a."'
                    : '\n\n⚠ Pas de corde. Traversée à gué = risque de mort réel.\nSurikat : "On aurait dû acheter une corde à Stockholm."';
            UI.showText(
                `LA RIVIÈRE EST DÉCHAÎNÉE\n\nCourant violent. Rochers glissants. L'eau monte jusqu'aux genoux.${dangerNote}`,
                choices
            );
        }
    },

    riverRope(callback) {
        Game.modifyResource('energy', -5);
        Game.addJournalEntry('Corde parachute tendue sur la rivière. Traversée parfaite. Surikat approbateur.', 'note');
        UI.showText(
            `La corde est tendue d'une rive à l'autre.\n\nChacun la tient à deux mains. Seize scouts. Cinq minutes.\n\nL'eau bouillonne sous les pieds. Personne ne chute.\n\nSurikat : "C'est exactement pour ça qu'on a une corde."\n\n−5 énergie · Traversée parfaite`,
            [{ text: 'Continuer (satisfaits)', action: callback }]
        );
    },

    riverFordStick(callback) {
        // Bout de bois — 50% effectiveness
        Game.modifyResource('energy', -12);
        if (Math.random() < 0.5) {
            Game.addJournalEntry('Traversée de rivière avec le bout de bois. Risqué mais réussi.', 'note');
            UI.showText(
                `Argali plante le bout de bois dans les galets du fond.\nLes scouts s'y agrippent à tour de rôle.\n\nC'est lent. C'est précaire. Mais tout le monde passe.\n\nShikari, dernier, le récupère.\n"Utile. Pas aussi bien qu'une corde. Mais utile."\n\n−12 énergie · Traversée réussie`,
                [{ text: 'Continuer (soulagés)', action: callback }]
            );
        } else {
            const alive  = Game.state.party.filter(s => s.alive);
            const victim = alive[Math.floor(Math.random() * alive.length)];
            if (victim) {
                Game.addCondition(victim.name, 'hypothermia', 'moderate');
                Game.modifyResource('morale', -12);
                Game.addJournalEntry(`${victim.name} emporté brièvement par la rivière. Hypothermie. Le bout de bois n'a pas suffi.`);
                UI.showText(
                    `EMPORTÉ PAR LE COURANT\n\nLe bout de bois cède quand ${victim.name} le saisit.\nLe courant est plus fort que prévu.\n\n${victim.name} est emporté sur dix mètres. On court sur la rive.\nOn le tire sur les galets. Vivant. Tremblant.\n\n"Une corde..." dit Surikat. Voix calme. Encore plus inquiétante.\n\nSans corde, on joue aux dés avec la rivière.\n\n[🥶 Hypothermie modérée — ${victim.name}]\n−12 énergie · −12 moral`,
                    [{ text: 'Continuer', action: callback }]
                );
            } else {
                callback();
            }
        }
    },
    
    riverFord(callback) {
        // Aucun équipement — 75% de risque
        const roll = Math.random();
        if (roll < 0.25) {
            // Lucky: traversée sans dommage
            Game.modifyResource('energy', -15);
            Game.addJournalEntry('Traversée de rivière à gué. Chanceux. Tout le monde est passé.');
            UI.showText(
                `TRAVERSÉE À MAINS NUES\n\nShikari entre le premier. L'eau monte jusqu'à la taille.\n\nLe courant pousse fort. Très fort. Les genoux tremblent.\nMais le fond est là. Rocheux. Stable.\n\nTout le monde passe. Chanceux.\n\n"On ne le refera plus," dit Surikat.\n\n−15 énergie`,
                [{ text: 'Continuer (trempés mais vivants)', action: callback }]
            );
        } else if (roll < 0.75) {
            // Hypothermie — 50% de chance
            const alive  = Game.state.party.filter(s => s.alive);
            const victim = alive[Math.floor(Math.random() * alive.length)];
            if (victim) {
                Game.addCondition(victim.name, 'hypothermia', 'severe');
                Game.modifyResource('energy', -20);
                Game.modifyResource('morale', -15);
                Game.addJournalEntry(`Traversée à gué. ${victim.name} : hypothermie sévère. Pas de corde = dés de mort.`);
                UI.showText(
                    `HYPOTHERMIE SÉVÈRE\n\n${victim.name} glisse. Le courant le renverse.\nIl lutte. Perd du terrain.\n\nOn le sort à bout de bras, trentaine de secondes dans l'eau à 7°C.\n\nSon visage est gris. Il tremble sans pouvoir s'arrêter.\n\n"Il faut le réchauffer. Immédiatement."\n\n[🥶 Hypothermie sévère — ${victim.name} — sans traitement rapide, risque vital]\n−20 énergie · −15 moral\n\n⚑ Une corde aurait coûté 50 SEK à Stockholm.`,
                    [{ text: 'Continuer (installer un camp d\'urgence)', action: callback }]
                );
            } else { callback(); }
        } else {
            // Mort — 25% de chance
            const victim = Game.killScout('Le fleuve prend. Le fleuve ne rend pas.');
            if (victim) {
                Game.modifyResource('morale', -25);
                UI.showText(
                    `${victim} perd pied à mi-traversée.\n\nLe courant est trop fort. On crie son nom.\n\nIl disparaît sous la surface.\n\nLe fleuve prend. Le fleuve ne rend pas.\n\n⚑ Une corde à 50 SEK aurait tout changé.`,
                    [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },
    
    riverBridge(callback) {
        Game.modifyResource('energy', -15);
        Game.addJournalEntry('Détour pour trouver un pont. Sécuritaire.');
        UI.showText(
            `Le groupe marche 2 heures en amont. Un vieux pont en bois.\n\nTraversée sans incident. -15 énergie.`,
            [{ text: 'Continuer', action: callback }]
        );
    },
    
    // EVENT: Reindeer stampede
    eventReindeerStampede: {
        execute(callback) {
            if (Math.random() < 0.7) {
                Game.modifyResource('morale', 8);
                Game.addJournalEntry('Troupeau de rennes aperçu. Majestueux.');
                UI.showText(
                    `TROUPEAU DE RENNES\n\nUn troupeau traverse au loin. Paisible, majestueux.\n\nLe groupe s'arrête pour regarder. +8 moral.\n\nKana : "La Suède est belle."`,
                    [{ text: 'Continuer', action: callback }]
                );
            } else {
                const victim = Game.killScout('Les rennes ont paniqué.');
                if (victim) {
                    Game.modifyResource('morale', -18);
                    UI.showText(
                        `STAMPEDE DE RENNES\n\nQuelque chose effraie le troupeau. Ils chargent.\n\n${victim} était au mauvais endroit.\n\nLes rennes ne s'arrêtent pas.`,
                        [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
                    );
                } else {
                    callback();
                }
            }
        }
    },
    
    // EVENT: Epic viewpoint
    eventViewpoint: {
        execute(callback) {
            Game.modifyResource('morale', 12);
            Game.addJournalEntry('Point de vue incroyable. Moment mémorable.');
            UI.showText(
                `POINT DE VUE INCROYABLE\n\nLe sommet s'ouvre sur une vallée infinie. Lacs, forêts, montagnes à perte de vue.\n\nLe groupe reste silencieux. C'est... magnifique.\n\n+12 moral.\n\nAlpaga : "Pour ça que je marche."`,
                [
                    { text: 'Admirer prudemment', action: callback },
                    { text: 'S\'approcher du bord (risqué)', action: () => Events.viewpointEdge(callback) }
                ]
            );
        }
    },
    
    viewpointEdge(callback) {
        if (Math.random() < 0.8) {
            UI.showText(
                `Le groupe s'approche. La vue est encore meilleure.\n\nShikari commence à glisser. Shikra le rattrape.\n\n"Trop près," murmure Paka.`,
                [{ text: 'Continuer', action: callback }]
            );
        } else {
            const victim = Game.killScout('Trop près du bord.');
            if (victim) {
                Game.modifyResource('morale', -20);
                UI.showText(
                    `${victim} s'approche trop. La pierre cède.\n\nLa chute est silencieuse.\n\nLa vue était magnifique. Le prix était trop haut.`,
                    [{ text: 'Reculer', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },
    
    // EVENT: Gear failure
    eventGearFailure: {
        execute(callback) {
            const items = Game.state.inventory.filter(i => i.condition !== 'Cassé');
            if (items.length === 0) {
                callback();
                return;
            }
            
            const item = items[Math.floor(Math.random() * items.length)];
            Game.damageItem(item.name);
            Game.addJournalEntry(`${item.name} endommagé.`);
            
            UI.showText(
                `CATASTROPHE MATÉRIEL\n\n${item.name} : ${item.condition}.\n\nCe n'est pas mortel. Juste misérable.`,
                [{ text: 'Continuer', action: callback }]
            );
        }
    },
    
    // EVENT: Homesickness
    eventHomesickness: {
        execute(callback) {
            UI.showText(
                `LE MAL DU PAYS\n\nUn des scouts pleure en silence. Il veut rentrer.\n\nPaka : "On le réconforte ou... ?"`,
                [
                    { text: 'Réconforter (+moral)', action: () => Events.homesickComfort(callback) },
                    { text: 'Ignorer (rien)', action: () => Events.homesickIgnore(callback) }
                ]
            );
        }
    },
    
    homesickComfort(callback) {
        Game.modifyResource('morale', 8);
        Game.addJournalEntry('Scout réconforté. Le groupe se serre les coudes.');
        UI.showText(
            `Kana s'assoit à côté. Parle doucement. Le scout arrête de pleurer.\n\n+8 moral.\n\n"On est ensemble," dit Kana. "On finit ensemble."`,
            [{ text: 'Continuer', action: callback }]
        );
    },
    
    homesickIgnore(callback) {
        if (Math.random() < 0.3) {
            // Scout leaves — mark alive=false in party array to keep counter consistent
            const alive  = Game.state.party.filter(s => s.alive);
            const leaver = alive.length > 0 ? alive[Math.floor(Math.random() * alive.length)] : null;
            if (leaver) {
                leaver.alive = false;
                Game.state.scouts--;
                Game.state.deadScouts = Game.state.deadScouts || [];
                Game.state.deadScouts.push({ name: leaver.name, cause: 'Parti dans la nuit. Le mal du pays a gagné.' });
                Game.addJournalEntry(`${leaver.name} a quitté le groupe pendant la nuit. Personne ne l'a vu partir.`);
            }
            Game.modifyResource('morale', -15);
            const who = leaver ? leaver.name : 'Il';
            UI.showText(
                `Le lendemain matin, ${who} n'est plus là. Parti pendant la nuit.\n\nOn ne l'a jamais revu. -1 scout, -15 moral.\n\nJaguaroundi : "Il a eu raison de partir."`,
                [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
            );
        } else {
            // Scout stays — but ignoring always leaves a mark
            Game.modifyResource('morale', -7);
            Game.addJournalEntry('Scout mal du pays ignoré. Il reste mais le groupe s\'en souvient.');
            UI.showText(
                `Le scout essuie ses larmes seul. Il repart quand tout le monde repart.\n\nPersonne ne lui a rien dit.\n\nDingo note quelque chose dans son journal.\nKana regarde ses pieds.\n\nCe soir-là, le feu est plus silencieux que d'habitude.\n\n−7 moral (le groupe a vu. Le groupe n'a rien fait.)`,
                [{ text: 'Continuer', action: callback }]
            );
        }
    },
    
    // EVENT: Lost in forest
    eventLostInForest: {
        execute(callback) {
            UI.showText(
                `PERDUS\n\nOcelot tenait la carte. La carte était à l'envers.\n\nLe groupe est perdu. Très perdu.\n\nArgali : "Donne-moi cette carte."`,
                [
                    { text: 'Chercher le chemin (coûte temps)', action: () => Events.lostSearch(callback) },
                    { text: 'Continuer au hasard (risqué)', action: () => Events.lostRandom(callback) }
                ]
            );
        }
    },
    
    lostSearch(callback) {
        Game.modifyResource('energy', -18);
        Game.addJournalEntry('Le groupe s\'était perdu. Argali a retrouvé le chemin en 40 minutes.');
        UI.showText(
            `Argali étudie la carte. Le soleil. Les mousses sur les arbres — le nord est toujours là.\n\n40 minutes de navigation méthodique.\n\n"Par là." Il repart sans expliquer davantage.\n\nTout le monde suit sans discuter.\n\n−18 énergie (temps perdu)\n\nOcelot : "Désolé..."\nArgali : "Garde la carte à l'endroit la prochaine fois."`,
            [{ text: 'Continuer', action: callback }]
        );
    },
    
    lostRandom(callback) {
        if (Math.random() < 0.6) {
            // "Lucky" outcome — but still clearly WORSE than searching carefully
            Game.modifyResource('energy', -28);
            Game.modifyResource('morale', -15);
            Game.modifyResource('health', -1);
            Game.addJournalEntry('Perdus 2 heures à marcher au hasard. Quelqu\'un s\'est blessé. −1 Santé. Argali aurait fait mieux.');
            UI.showText(
                `Le groupe s'affole. Arbres. Encore des arbres. Tous identiques.\n\nKana pleure en silence. Moustak trébuche sur une racine — chevilles à vif.\nLa panique est là, palpable.\n\nDeux heures plus tard : un sentier. Par chance.\n\n−28 énergie · −15 moral · −1 Santé\n\n⚑ Argali aurait retrouvé le chemin en 40 minutes, sans blessure.`,
                [{ text: 'Continuer (épuisés et honteux)', action: callback }]
            );
        } else {
            const count = Math.random() < 0.5 ? 1 : 2;
            const victims = [];
            for (let i = 0; i < count; i++) {
                const v = Game.killScout('La forêt gagne toujours.');
                if (v) victims.push(v);
            }
            
            if (victims.length > 0) {
                Game.modifyResource('morale', -20);
                UI.showText(
                    `Le groupe se sépare. Erreur fatale.\n\n${victims.join(' et ')} ne reviennent pas.\n\nLa forêt est patiente. La forêt gagne toujours.`,
                    [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },
    
    // EVENT: Fisherman (positive)
    eventFisherman: {
        execute(callback) {
            Game.modifyResource('food', 6);
            Game.modifyResource('morale', 8);
            Game.addJournalEntry('Pêcheur local rencontré. Nourriture partagée.');
            UI.showText(
                `PÊCHEUR LOCAL\n\nUn vieil homme au bord du lac. Il partage son poisson fumé.\n\n"La montagne est dangereuse," dit-il. "Faites attention."\n\n+6 kg, +8 moral, +100 angoisse.`,
                [{ text: 'Remercier et continuer', action: callback }]
            );
        }
    },
    
    // EVENT: Fika (always positive)
    eventFika: {
        execute(callback) {
            Game.modifyResource('morale', 12);
            Game.modifyResource('energy', 8);
            Game.addJournalEntry('Pause fika suédoise. Sacré.');
            UI.showText(
                `FIKA\n\nLe groupe trouve le spot parfait. Vue magnifique. Café chaud. Kanelbullar.\n\nMoment de paix totale.\n\n+12 moral, +8 énergie.\n\nLe fika est sacré.`,
                [{ text: 'Savourer', action: callback }]
            );
        }
    },
    
    // EVENT: Raft building (special set piece)
    eventRaftBuild: {
        execute(callback) {
            UI.showText(
                `CONSTRUCTION DU RADEAU\n\nPaka sort son tomahawk. "On construit un radeau."\n\nLe groupe : "...sérieux ?"\n\nPaka : "SÉRIEUX."`,
                [
                    { text: 'Construire le radeau (minijeu)', action: () => Events.raftMinigame(callback) },
                    { text: 'Contourner le lac (long)', action: () => { Game.modifyResource('energy', -20); callback(); } }
                ]
            );
        }
    },
    
    raftMinigame(callback) {
        // Simple raft building minigame
        Game.state.inMinigame = true;
        const container = document.getElementById('minigame-container');
        container.classList.remove('hidden');
        
        container.innerHTML = `
            <div style="background:linear-gradient(160deg,rgba(18,10,4,0.99),rgba(10,6,2,0.99));border:1px solid #8B6914;border-radius:6px;padding:36px 40px;width:min(580px,88vw);text-align:center;box-shadow:0 0 60px rgba(0,0,0,0.9);">
                <div class="minigame-title">🪵 CONSTRUCTION DU RADEAU</div>
                <div class="minigame-instructions">
                    Le groupe coupe des rondins de bouleau. Paka dirige les opérations.<br><br>
                    Shikari tombe dans le lac trois fois pendant la construction.<br><br>
                    <em>Après 4 heures de travail acharné : le radeau est prêt !</em>
                </div>
                <button class="minigame-close" id="raft-done">⛵ Lancer le radeau !</button>
            </div>
        `;
        
        document.getElementById('raft-done').addEventListener('click', () => {
            Game.state.inMinigame = false;
            container.classList.add('hidden');
            Game.addJournalEntry('Radeau construit. Traversée du lac.');
            Game.modifyResource('morale', 15);
            
            UI.showText(
                `Le radeau flotte ! Le groupe monte dessus prudemment.\n\nTraversée paisible. Kana lit un livre sur le radeau.\n\n+15 moral.\n\nPaka : "Je vous avais dit."`,
                [{ text: 'Continuer', action: callback }]
            );
        });
    },
    
    // EVENT: Snow crossing (mountain-specific)
    eventSnowCrossing: {
        execute(callback) {
            UI.showText(
                `TRAVERSÉE DE NEIGE\n\nEn plein été. Il y a de la neige. Beaucoup de neige.\n\nMoustak : "C'est... normal ?"`,
                [
                    { text: 'Traverser prudemment', action: () => Events.snowCross(callback) },
                    { text: 'Contourner', action: () => { Game.modifyResource('energy', -15); callback(); } }
                ]
            );
        }
    },
    
    snowCross(callback) {
        if (Math.random() < 0.7) {
            const hasSnowshoes = Game.hasItem('Raquettes à neige');
            const energyCost = hasSnowshoes ? -5 : -12;
            Game.modifyResource('energy', energyCost);
            Game.addJournalEntry(hasSnowshoes ? 'Traversée de neige avec raquettes. Largement plus facile.' : 'Traversée de neige réussie.');
            UI.showText(
                hasSnowshoes
                    ? `Le groupe chausse les raquettes. La neige ne résiste pas.\n\nTout le monde passe en 10 minutes.\n\nOurson : "Les raquettes... c'était une bonne idée."\n\n−5 énergie (raquettes)`
                    : `Le groupe traverse lentement. Neige jusqu'aux genoux.\n\nTout le monde passe. −12 énergie.\n\nOurson : "J'ai les pieds mouillés. Je déteste tout."`,
                [{ text: 'Continuer', action: callback }]
            );
        } else {
            const victim = Game.killScout('La neige était glissante.');
            if (victim) {
                Game.modifyResource('morale', -18);
                UI.showText(
                    `${victim} glisse. Tente de se rattraper. Glisse encore.\n\nLa pente était plus raide qu'elle n'en avait l'air.\n\nLa neige était glissante.`,
                    [{ text: 'Continuer', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },
    
    // ══════════════════════════════════════════════════════════════
    //  12 NEW EVENTS
    // ══════════════════════════════════════════════════════════════

    // EVENT: Map debate (Argali vs Ocelot)
    eventMapDebate: {
        execute(callback) {
            UI.showText(
                `DÉBAT DE NAVIGATION\n\nArgali et Ocelot regardent la carte depuis 10 minutes.\n\nArgali : "On tourne à gauche au prochain cours d'eau."\nOcelot : "Non, à droite. Le soleil est à l'ouest."\nArgali : "Exactement, donc on va à gauche."\nOcelot : "..."\n\nQui a raison ?`,
                [
                    { text: 'Suivre Argali (expert)',   action: () => Events.mapFollowArgali(callback) },
                    { text: 'Suivre Ocelot (instinct)', action: () => Events.mapFollowOcelot(callback) },
                    { text: 'Voter démocratiquement',   action: () => Events.mapVote(callback) },
                ]
            );
        }
    },

    mapFollowArgali(callback) {
        Game.modifyResource('energy', -5);
        Game.modifyResource('morale', 5);
        Game.addJournalEntry('Débat de navigation. Argali avait raison. On gagne du temps.', 'note');
        UI.showText(
            `Argali déplie la carte, pointe deux repères, calcule l'angle du soleil.\n\nCinq minutes. "Par ici. On gagne 20 minutes."\n\nIl avait raison. Il avait forcément raison.\n\nOcelot le reconnaît en silence. C'est très significatif.\n\n−5 énergie (consultation) · +5 moral (efficacité)`,
            [{ text: 'Continuer', action: callback }]
        );
    },

    mapFollowOcelot(callback) {
        if (Math.random() < 0.75) {
            // Usually wrong — instinct fails in the wilderness
            Game.modifyResource('energy', -14);
            Game.modifyResource('morale', -8);
            Game.addJournalEntry('Ocelot avait tort. Détour d\'une heure dans les marécages.', 'note');
            UI.showText(
                `Mauvais chemin. La forêt devient marécageuse. Le sentier disparaît.\n\nUne heure perdue à rebrousser chemin.\n\nOcelot : "Le soleil avait bougé."\nArgali (en silence, très, très éloquent) : "..."\n\n−14 énergie · −8 moral (Argali avait prévenu)`,
                [{ text: 'Continuer (détrempés)', action: callback }]
            );
        } else {
            // Occasionally right — the underdog wins sometimes
            Game.modifyResource('morale', 12);
            Game.modifyResource('energy', -3);
            Game.addJournalEntry('Ocelot avait raison ! Surprise totale. Argali silencieux.', 'note');
            UI.showText(
                `Ocelot avait raison.\n\nLe chemin s'ouvre exactement comme il l'avait dit.\n\nSurprise générale. Argali recompte ses pas trois fois.\nOcelot rayonne. Longuement. Très longuement.\n\n"T'as vu, Argali ?"\n\nArgali ne répond pas. Mais il note mentalement.\n\n+12 moral (l'instinct gagne parfois) · −3 énergie`,
                [{ text: 'Continuer', action: callback }]
            );
        }
    },

    mapVote(callback) {
        Game.modifyResource('energy', -8);
        Game.addJournalEntry('Vote sur la direction à prendre. La démocratie scouts fonctionne à moitié.', 'note');
        UI.showText(
            `Le vote donne 11-9 pour Argali.\nArgali : "Démocratique."\nOcelot : "11 personnes ont tort."\n\nFin de la discussion. -8 énergie (la réunion a duré).`,
            [{ text: 'Continuer', action: callback }]
        );
    },

    // EVENT: Guitar session (positive, morale boost)
    eventGuitarSession: {
        execute(callback) {
            Game.modifyResource('morale', 14);
            Game.modifyResource('energy', 5);
            Game.addJournalEntry('Pause musicale. Corsak joue de la guitare pendant la marche.', 'note');
            UI.showText(
                `PAUSE MUSICALE\n\nCorsak sort la guitare de son sac.\nTout le monde s'arrête.\n\nIl commence à jouer. Pas une chanson scout — quelque chose de vrai.\nLes 16 scouts s'assoient sur leurs sacs et écoutent.\n\nIl joue jusqu'à ce qu'Alpaga dit "encore".\nCorsak joue encore.\n\n+14 moral · +5 énergie (repos)`,
                [{ text: 'Reprendre la marche (à contrecœur)', action: callback }],
                null,
                { speaker: 'Corsak' }
            );
        }
    },

    // EVENT: Broken boot
    eventBrokenBoot: {
        execute(callback) {
            const hasBootKit = Game.hasItem('Kit réparation bottes');
            const choices = [];
            if (hasBootKit) {
                choices.push({ text: '🥾 Réparer proprement (kit dispo — 10 min)', action: () => {
                    Game.modifyResource('energy', -2);
                    Game.addJournalEntry('Kit réparation bottes utilisé. Chaussure comme neuve. Achat visionnaire.');
                    UI.showText('Vous sortez le kit.\n\nColle spéciale. Patch. Lacets de rechange.\nDix minutes. Propre. Solide.\n\nMustak regarde sa chaussure.\n"Elle est mieux qu\'avant."\n\nShikari : "C\'est le kit réparation. C\'est fait pour ça."\n\n−2 énergie · Réparation parfaite', [{ text: 'Continuer', action: callback }]);
                } });
            }
            choices.push(
                { text: 'Réparer avec du scotch et de la corde', action: () => Events.bootRepair(callback) },
                { text: 'Porter Moustak (généreux mais épuisant)', action: () => Events.bootCarry(callback) }
            );
            UI.showText(
                `SEMELLE MORTE\n\nMustak s'arrête.\nIl regarde son pied. Sa semelle pend comme une langue.\n\n"Ma chaussure."\n\nLong silence.\n\n"Ma chaussure."`,
                choices
            );
        }
    },

    bootRepair(callback) {
        Game.addJournalEntry('Chaussure réparée avec du scotch. Innovation scoute.', 'note');
        UI.showText(
            `30 minutes de chirurgie podologique.\n\nDu scotch d'emballage, de la corde parachute, et la détermination de Shikari.\n\nLa chaussure tient. Plus ou moins.\nMoustak marche en regardant ses pieds toutes les 30 secondes.\n\n"C'est fonctionnel," dit Shikari.\n"C'est hideux," dit Moustak.\n"Les deux ne s'excluent pas," dit Dingo.`,
            [{ text: 'Continuer avec prudence', action: callback }],
            null, { speaker: 'Shikari' }
        );
    },

    bootCarry(callback) {
        Game.modifyResource('energy', -15);
        Game.modifyResource('morale', 10);
        Game.addJournalEntry('Shikari et Ocelot ont porté Moustak en relais. Solidarité épuisante.', 'note');
        UI.showText(
            `Shikari et Ocelot portent Moustak à tour de rôle.\n\nMoustak : "Je peux marcher."\nShikari : "Non."\n\nAprès 2 km, ils trouvent des branches pour fabriquer une béquille.\nMoustak peut marcher. Un peu.\n\n-15 énergie · +10 moral (solidarité)`,
            [{ text: 'Continuer lentement', action: callback }]
        );
    },

    // EVENT: Lost scout (scary but resolved)
    eventLostScout: {
        execute(callback) {
            UI.showText(
                `SCOUT MANQUANT\n\nSurikat compte. Il recompte.\n\n"Il en manque un."\n\nQui ? Ocelot — il n'est plus dans la colonne.\n\nOcelot : (voix de loin) "J'avais besoin de faire pipi !"`,
                [
                    { text: 'Attendre (2 min)', action: () => Events.lostScoutWait(callback) },
                    { text: 'Chercher', action: () => Events.lostScoutSearch(callback) },
                ]
            );
        }
    },

    lostScoutWait(callback) {
        Game.addJournalEntry('Ocelot s\'était écarté. Il est revenu. Surikat a eu 10 ans de moins.', 'note');
        UI.showText(
            `Ocelot émerge des arbres, parfaitement serein.\n\nSurikat le regarde pendant 5 secondes.\nSurikat : "Ne faites plus jamais ça."\nOcelot : "Je l'avais dit."\nSurikat : "Vous ne l'avez pas dit."\n\nTout le monde est là. On repart.`,
            [{ text: 'Continuer (Surikat tremble encore)', action: callback }],
            null, { speaker: 'Surikat' }
        );
    },

    lostScoutSearch(callback) {
        Game.modifyResource('energy', -8);
        Game.addJournalEntry('Recherche d\'Ocelot. 20 minutes. Il était derrière un arbre.', 'note');
        UI.showText(
            `20 minutes de recherche paniquée.\nCri dans la forêt. Personne.\nCri encore. Silence.\n\nArgali fait le tour par la droite.\nOcelot est assis sur un rocher, admirant la vue.\n\n"J'attendais que vous me trouviez."\n\nArgali : "..." (pas de mots adequats)\n\n-8 énergie`,
            [{ text: 'Reprendre (avec Ocelot devant)', action: callback }]
        );
    },

    // EVENT: Mushrooms
    eventMushrooms: {
        execute(callback) {
            UI.showText(
                `CHAMPIGNONS\n\nShikari s'arrête devant un tapis de champignons orange.\n\n"Chanterelles. Comestibles à 99%."\n\nOurson : "À 99% ?"\nShikari : "Je suis pas mycologue."`,
                [
                    { text: 'Cueillir les champignons (risqué)', action: () => Events.mushroomsEat(callback) },
                    { text: 'Photographier et continuer',        action: () => { Game.modifyResource('morale', 4); callback(); } },
                ]
            );
        }
    },

    mushroomsEat(callback) {
        if (Math.random() < 0.75) {
            Game.modifyResource('food', 5);
            Game.modifyResource('morale', 8);
            Game.addJournalEntry('Chanterelles. C\'était vraiment des chanterelles.', 'note');
            UI.showText(
                `C'étaient bien des chanterelles.\n\nPoêlées au réchaud avec du sel. Festin de forêt.\n\nShikari : "99%, c'était arrondi à la baisse."\n\n+5 kg · +8 moral`,
                [{ text: 'Continuer repus', action: callback }]
            );
        } else {
            Game.modifyResource('health', -1);
            Game.modifyResource('energy', -10);
            Game.addJournalEntry('Pas des chanterelles. Quelques scouts malades.', 'note');
            UI.showText(
                `Ce n'étaient pas des chanterelles.\nOu si, mais il y avait autre chose mélangé.\n\nCinq scouts passent une mauvaise nuit.\nShikari : "Le 1% est arrivé."\n\n-1 Santé · -10 énergie`,
                [{ text: 'Continuer (en évitant les buissons)', action: callback }]
            );
        }
    },

    // EVENT: Old cabin
    eventOldCabin: {
        execute(callback) {
            Game.modifyResource('morale', 6);
            Game.addJournalEntry('Vieille cabane suédoise abandonnée. Paka dit qu\'on y dort.', 'note');
            UI.showText(
                `UNE CABANE\n\nAu milieu de nulle part : une petite cabane en bois.\nFermée à clef. Vieille. Probablement de la fin du XIXe.\n\nPaka : "On entre."\nSurikat : "C'est de l'effraction."\nPaka : "C'est de la survie."\nSurikat : "On n'est pas en mode survie."\nPaka : "On l'est toujours."`,
                [
                    { text: 'Entrer (aventureux)', action: () => Events.cabinEnter(callback) },
                    { text: 'S\'abriter dehors (prudent)', action: () => { Game.modifyResource('morale', -3); callback(); } },
                ]
            );
        }
    },

    cabinEnter(callback) {
        const luck = Math.random();
        if (luck < 0.6) {
            Game.modifyResource('food', 3);
            Game.modifyResource('morale', 12);
            Game.addJournalEntry('Cabane : réserves de nourriture séchée trouvées. Et un livre de bord.', 'note');
            UI.showText(
                `La cabane est propre, sèche. Un abri de chasseur.\n\nSur une étagère : viande séchée, allumettes, un livre de bord.\n\nDernier entrée : 1978.\n\nDingo lit à voix haute. "Vu l'ours de l'année. Immense."\n\n+3 kg · +12 moral`,
                [{ text: 'Continuer avec les provisions', action: callback }]
            );
        } else {
            Game.modifyResource('morale', -5);
            Game.addJournalEntry('Cabane vide. Inquiétant. Mystérieux.', 'note');
            UI.showText(
                `La cabane est vide. Pas d'effets personnels. La porte n'était pas verrouillée de l'intérieur.\n\nQuelque chose est parti preciptamment.\n\nOurson : "J'aime pas ça."\nDingo : "Moi non plus."\n\n-5 moral · Mystère non résolu.`,
                [{ text: 'Partir vite', action: callback }]
            );
        }
    },

    // EVENT: Bog / marécage
    eventBogCrossing: {
        execute(callback) {
            UI.showText(
                `MARÉCAGE\n\nLe sentier disparaît sous l'eau.\nTourbe. Mousses. L'eau monte jusqu'aux chevilles.\n\nArgali : "Tourbière. C'est quand même du chemin."\nOurson : "C'est du chemin dans l'eau froide."\nArgali : "Oui."`,
                [
                    { text: 'Traverser directement (rapide, mouillant)',    action: () => Events.bogDirect(callback) },
                    { text: 'Chercher un passage sec (long, mais propre)', action: () => Events.bogDetour(callback) },
                ]
            );
        }
    },

    bogDirect(callback) {
        Game.modifyResource('health', -1);
        Game.modifyResource('energy', -10);
        Game.addJournalEntry('Traversée de tourbière. 20 minutes de pieds mouillés. Efficace.', 'note');
        UI.showText(
            `Vingt minutes dans l'eau froide et noire.\nLa tourbe aspire les bottes.\nCinq scouts tombent.\n\nTout le monde finit de l'autre côté, mouillé, froid, mais vivant.\n\nOurson : "Je déteste tout."\nKana : "Tu l'as déjà dit."\nOurson : "Ça mérite une répétition."\n\n-1 Santé · -10 énergie`,
            [{ text: 'Continuer (mouillés)', action: callback }]
        );
    },

    bogDetour(callback) {
        Game.modifyResource('energy', -15);
        Game.addJournalEntry('Détour autour de la tourbière. 2h de perdu, pieds secs.', 'note');
        UI.showText(
            `Deux heures pour contourner. Le soleil a bougé.\n\nMais les pieds sont secs.\nOurson savoure cette victoire.\n\n-15 énergie · Pieds secs (victoire morale)`,
            [{ text: 'Continuer (fatigués mais secs)', action: callback }]
        );
    },

    // EVENT: Sami reindeer herder
    eventSamiReindeer: {
        execute(callback) {
            Game.modifyResource('food', 5);
            Game.modifyResource('morale', 10);
            Game.addJournalEntry('Rencontre avec un éleveur Sami. Fromage. Histoires. Humanité.', 'note');
            UI.showText(
                `L'ÉLEVEUR SAMI\n\nUn homme âgé avec un troupeau de rennes.\nIl s'arrête. Les regarde. Ils le regardent.\n\nIl dit quelque chose en same du Nord.\nArgali répond en suédois. L'homme sourit.\n\nIl sort du fromage de renne de son sac et le partage.\n\n"En Suède, on partage," dit Argali.\n\n+5 kg · +10 moral · Une rencontre vraie`,
                [{ text: 'Remercier et continuer', action: callback }],
                null,
                { speaker: 'Argali', photoIndex: 31 }
            );
        }
    },

    // EVENT: Norway glimpse (mountain only)
    eventNorwayGlimpse: {
        execute(callback) {
            Game.modifyResource('morale', 15);
            Game.addJournalEntry('Première vue sur la Norvège depuis les crêtes.', 'note');
            UI.showText(
                `LA NORVÈGE\n\nArgali pointe quelque chose au-delà de la crête.\n\n"Là. Ces montagnes-là."\n\nLe groupe regarde. Au loin, des sommets plus sombres.\nPlus escarpés. Plus grands.\n\n"C'est la Norvège."\n\nPersonne ne parle pendant une minute entière.\n\nMoustak : "On va vraiment jusque là-bas ?"\nArgali : "On est déjà là."\n\n+15 moral`,
                [{ text: 'Continuer vers la frontière', action: callback }],
                null,
                { photoIndex: 32 }
            );
        }
    },

    // EVENT: Alpine wildflowers (positive, mountain)
    eventWildflowers: {
        execute(callback) {
            Game.modifyResource('morale', 8);
            Game.addJournalEntry('Prairie alpine de fleurs sauvages. Kana en a cueilli un bouquet.', 'note');
            UI.showText(
                `PRAIRIE ALPINE\n\nLe sentier sort de la forêt sur une prairie.\nFleurs sauvages à perte de vue : jaune, violet, blanc.\n\nKana s'arrête et s'assoit.\n"Attendez."\n\nIl cueille un petit bouquet.\nNul ne lui demande pourquoi.\n\n"Pour les journaux de retour," dit-il.\n\n+8 moral`,
                [{ text: 'Continuer (légèrement enchantés)', action: callback }],
                null,
                { photoIndex: 33 }
            );
        }
    },

    // EVENT: Stream crossing (wilderness/lake/mountain)
    eventStreamCrossing: {
        execute(callback) {
            const hasRope  = Game.hasItem('Corde parachute');
            const hasStick = Game.hasItem('Bout de bois');
            const choices  = [];

            if (hasRope) {
                choices.push({ text: '🪢 Tendre la corde (0% risque — corde disponible)', action: () => Events.streamRope(callback) });
            }
            if (!hasRope && hasStick) {
                choices.push({ text: '🪵 Bout de bois comme appui (50% de risque)', action: () => Events.streamStick(callback) });
            }
            choices.push({ text: 'Traverser en chaîne humaine (20% de risque)', action: () => Events.streamChain(callback) });
            choices.push({ text: 'Construire un passage de fortune (−18 énergie, sûr)', action: () => Events.streamBuild(callback) });

            const dangerNote = hasRope ? '' : hasStick ? '\n\n⚠ Pas de corde. Le bout de bois peut aider — mais à 50% seulement.' : '\n\n⚠ Pas de corde. La traversée est dangereuse. Un scout peut être emporté.';
            UI.showText(
                `TORRENT DE MONTAGNE\n\nLe pont sur la carte n'existe plus.\nLe courant est fort. L'eau est froide.\nDes rochers glissants.${dangerNote}\n\nShikari : "Je passe en premier, je tends la main."`,
                choices
            );
        }
    },

    streamRope(callback) {
        Game.modifyResource('energy', -5);
        Game.addJournalEntry('Corde parachute tendue sur le torrent. Traversée en 10 minutes. Argali approbateur.', 'note');
        UI.showText(
            `Shikari attache la corde. Argali la tend de l'autre côté.\n\nSeize scouts passent en cinq minutes.\n\nLa rivière bouillonne en dessous.\nPersonne ne se mouille les pieds.\n\nArgali : "C'est pour ça qu'on achète de la corde."\n\n−5 énergie · Traversée parfaite`,
            [{ text: 'Continuer (satisfaits)', action: callback }]
        );
    },

    streamStick(callback) {
        // Bout de bois substitute — 50% effective
        Game.modifyResource('energy', -10);
        if (Math.random() < 0.5) {
            Game.addJournalEntry('Bout de bois utilisé comme appui — traversée risquée mais réussie.', 'note');
            UI.showText(
                `Argali plante le bout de bois dans le fond pierreux.\nShikari s'y accroche, tend la main au suivant.\n\nC'est précaire. L'eau est glacée. Mais ça tient.\n\nTout le monde passe. Kana trébuche, se rattrape.\nPersonne ne dit rien.\n\n"On aurait dû acheter une corde," dit Argali.\nTout le monde le savait déjà.\n\n−10 énergie · Traversée réussie (de justesse)`,
                [{ text: 'Continuer (soulagés)', action: callback }]
            );
        } else {
            // 50% : chute, hypothermie
            const victim = Game.state.party.filter(s => s.alive)[Math.floor(Math.random() * Game.state.party.filter(s => s.alive).length)];
            if (victim) {
                Game.addCondition(victim.name, 'hypothermia', 'moderate');
                Game.modifyResource('morale', -10);
                Game.addJournalEntry(`${victim.name} est tombé dans le torrent. Hypothermie légère. Le bout de bois n'a pas suffi.`);
                UI.showText(
                    `CHUTE DANS LE TORRENT\n\nLe bout de bois cède. ${victim.name} lâche prise.\n\nL'eau est à 6°C. Le courant l'emporte sur 8 mètres.\nOn le récupère, trempé, tremblant.\n\n"Je... je vais bien."\nSes lèvres sont bleues.\n\nUne corde aurait évité ça.\n\n[🥶 Hypothermie modérée — ${victim.name}]\n−10 énergie · −10 moral`,
                    [{ text: 'Continuer (lui faire sécher ses habits)', action: callback }]
                );
            } else {
                callback();
            }
        }
    },

    streamChain(callback) {
        if (Math.random() < 0.8) {
            Game.modifyResource('energy', -8);
            Game.addJournalEntry('Chaîne humaine pour traverser le torrent. Tout le monde est passé.', 'note');
            UI.showText(
                `Seize scouts main dans la main dans le courant.\nL'eau monte jusqu'aux genoux.\n\nShikari ancre la chaîne de l'autre côté.\nTout le monde passe.\n\nShikari en dernier, sans aide.\n"Je suis fort," dit-il.\nTout le monde le savait déjà.\n\n-8 énergie`,
                [{ text: 'Continuer', action: callback }],
                null,
                { speaker: 'Shikari', photoIndex: 34 }
            );
        } else {
            const v = Game.killScout('La rivière était plus forte que prévu.');
            if (v) {
                Game.modifyResource('morale', -20);
                UI.showText(
                    `La chaîne tient. Puis ${v} lâche une main.\n\nLe courant est plus fort qu'il n'y paraît.\n\n${v} est emporté. On crie. On court.\n\nOn ne retrouve que le sac.`,
                    [{ text: 'Traverser le reste avec plus de soin', action: () => Events.showQuip(callback) }]
                );
            } else {
                callback();
            }
        }
    },

    streamBuild(callback) {
        Game.modifyResource('energy', -18);
        Game.addJournalEntry('Pont de fortune avec des troncs. 3h de travail.', 'note');
        UI.showText(
            `Trois heures. Des troncs. De la corde.\nUn pont qui tient... à peu près.\n\nPaka : "C'est pas beau."\nArgali : "Ça tient."\nPaka : "C'est pas beau."\n\nÇa tient quand même.\n\n-18 énergie · Torrent traversé`,
            [{ text: 'Continuer (fiers et épuisés)', action: callback }]
        );
    },

    // ══════════════════════════════════════════════════════════════
    //  NEW EVENTS (bad / fun / tough choices)
    // ══════════════════════════════════════════════════════════════
    eventIllness: {
        execute(callback) {
            UI.showText(
                `MALADE\n\nUn scout vomit au bord du sentier. Fièvre. Il ne tient plus debout.\n\nSurikat : "Intoxication ? Virus ? On a une trousse."`,
                [
                    { text: 'Utiliser trousse premiers soins', action: () => Events.illnessHeal(callback) },
                    { text: 'Le faire reposer 2h (temps perdu)', action: () => Events.illnessRest(callback) },
                    { text: 'Continuer en le portant', action: () => Events.illnessCarry(callback) },
                ]
            );
        }
    },

    illnessHeal(callback) {
        if (Game.hasItem('Trousse premiers soins')) {
            Game.damageItem('Trousse premiers soins');
            Game.modifyResource('health', 1);
            Game.addJournalEntry('Scout soigné avec la trousse. Reprise en deux heures.');
            UI.showText('Bandages, anti-fièvre. Deux heures de repos forcé.\n\nLe scout se relève. Pâle, mais mobile.\n\n+1 Santé groupe · Trousse partiellement utilisée', [{ text: 'Continuer', action: callback }]);
        } else {
            UI.showText('Pas de trousse disponible.\n\nVous auriez dû en acheter une.', [{ text: 'Autre choix', action: () => Events.eventIllness.execute(callback) }]);
        }
    },

    illnessRest(callback) {
        Game.modifyResource('energy', -15);
        Game.modifyResource('morale', 5);
        Game.addJournalEntry('Halte de 2h pour un scout malade. Repos.');
        UI.showText('Le groupe s\'arrête. À l\'ombre. Deux heures plus tard, le scout va mieux.\n\n-15 énergie, +5 moral (solidarité).', [{ text: 'Repartir', action: callback }]);
    },

    illnessCarry(callback) {
        if (Math.random() < 0.4) {
            Game.modifyResource('energy', -25);
            Game.modifyResource('health', -1);
            UI.showText('Porter un malade en montée. Le groupe s\'épuise. Le scout va mieux le soir.\n\n-25 énergie, -1 santé.', [{ text: 'Continuer', action: callback }]);
        } else {
            const v = Game.killScout('Épuisement et fièvre.');
            if (v) {
                Game.modifyResource('morale', -20);
                UI.showText(`${v} n\'a pas survécu. Le groupe aurait dû s\'arrêter.\n\n-20 moral.`, [{ text: 'Continuer', action: () => Events.showQuip(callback) }]);
            } else callback();
        }
    },

    eventQuarrel: {
        execute(callback) {
            UI.showText(
                `BAGARRE\n\nJaguaroundi et Ourson en viennent aux mains. "C\'est lui qui a pris ma part !" "C\'est toi qui râles tout le temps !"\n\nPaka s\'interpose.`,
                [
                    { text: 'Séparer et réprimander les deux', action: () => { Game.modifyResource('morale', -5); Game.addJournalEntry('Querelle entre scouts. Réprimande.'); UI.showText('Les deux sont punis. Ambiance glaciale.\n\n-5 moral.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Partager équitablement les rations', action: () => { Game.modifyResource('morale', 8); UI.showText('Vous recalculez les parts. Les deux acceptent.\n\n+8 moral.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Ignorer (ils se calmeront)', action: () => { if (Math.random() < 0.3) { Game.modifyResource('morale', -12); UI.showText('La tension monte. Le groupe est divisé.\n\n-12 moral.', [{ text: 'Continuer', action: callback }]); } else { UI.showText('Ils finissent par se taire. Ourson boude.\n\nRien.', [{ text: 'Continuer', action: callback }]); } } },
                ]
            );
        }
    },

    eventShareFoodStranger: {
        execute(callback) {
            UI.showText(
                `ÉTRANGER AFFAMÉ\n\nUn randonneur seul, perdu, n\'a plus de nourriture depuis deux jours. Il demande de l\'aide.\n\nSurikat : "On en a juste assez pour nous."\nKana : "On peut partager un peu."`,
                [
                    { text: 'Donner 5 kg', action: () => { Game.modifyResource('food', -5); Game.modifyResource('morale', 12); Game.addJournalEntry('Nourriture partagée avec un randonneur.'); UI.showText('Il pleure de gratitude. Vous repartez le cœur léger.\n\n-5 kg, +12 moral.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Refuser (survivre d\'abord)', action: () => { Game.modifyResource('morale', -8); UI.showText('Vous refusez. Il part sans un mot. Le groupe évite les regards.\n\n-8 moral.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Donner 2 kg (compromis)', action: () => { Game.modifyResource('food', -2); Game.modifyResource('morale', 4); UI.showText('Un peu de nourriture. Il remercie. "Bonne route."\n\n-2 kg, +4 moral.', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    eventTrailMagic: {
        execute(callback) {
            Game.modifyResource('food', 4);
            Game.modifyResource('morale', 14);
            Game.addJournalEntry('Trail magic : cadeaux laissés par d\'autres randonneurs.');
            UI.showText(
                `TRAIL MAGIC\n\nAu bord du sentier : une boîte en bois. "Prenez ce dont vous avez besoin."\n\nÀ l\'intérieur : barres de céréales, fruits secs, un mot en suédois.\n\nKana lit à voix haute : "Bonne route. — Les randonneurs de Goteborg."\n\n+4 kg, +14 moral.`,
                [{ text: 'Remercier (dans sa tête) et repartir', action: callback }]
            );
        }
    },

    eventWildlifeSighting: {
        execute(callback) {
            Game.modifyResource('morale', 10);
            Game.addJournalEntry('Observation d\'un animal sauvage. Moment magique.');
            UI.showText(
                `FAUNE\n\nUn renard traverse le sentier. Il s\'arrête. Vous vous regardez.\n\nPuis il disparaît dans les buissons. Personne n\'a bougé.\n\n+10 moral.`,
                [{ text: 'Continuer (sourire aux lèvres)', action: callback }]
            );
        }
    },

    eventFrostbite: {
        execute(callback) {
            UI.showText(
                `GELURES\n\nMoustak a les doigts blancs. Il n\'a pas mis ses gants à temps.\n\n"Ça pique."\n\nSurikat : "Friction, pas de chaleur directe."`,
                [
                    { text: 'Soigner avec la trousse', action: () => { if (Game.hasItem('Trousse premiers soins')) { Game.damageItem('Trousse premiers soins'); Game.modifyResource('health', 1); UI.showText('Réchauffement progressif. Bandages. Les doigts reprennent couleur.\n\n+1 Santé.', [{ text: 'Continuer', action: callback }]); } else { UI.showText('Pas de trousse.', [{ text: 'Autre choix', action: () => Events.eventFrostbite.execute(callback) }]); } } },
                    { text: 'Réchauffer au feu de poche', action: () => { Game.modifyResource('health', -1); UI.showText('Mauvais réflexe. La douleur empire. On repart quand même.\n\n-1 santé.', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    eventLandslide: {
        execute(callback) {
            if (Math.random() < 0.35) {
                const v = Game.killScout('Éboulement.');
                if (v) {
                    Game.modifyResource('morale', -22);
                    UI.showText(`ÉBOULEMENT\n\nLes pierres dévalent. ${v} n\'a pas eu le temps.\n\n-22 moral.`, [{ text: 'Fuir', action: () => Events.showQuip(callback) }]);
                } else callback();
            } else {
                Game.modifyResource('energy', -18);
                Game.addJournalEntry('Éboulement évité de justesse. Détour épuisant.');
                UI.showText('Le sentier s\'effondre devant vous. Vous faites un grand détour.\n\n-18 énergie.', [{ text: 'Continuer', action: callback }]);
            }
        }
    },

    eventHypothermia: {
        execute(callback) {
            UI.showText(
                `HYPOTHERMIE\n\nUn scout tremble. L\'eau du lac était glaciale. Il ne se réchauffe pas.\n\nPaka : "Couverture de survie. Couches. Serrez-le."`,
                [
                    { text: 'Arrêt réchauffement (1h)', action: () => { Game.modifyResource('energy', -12); Game.modifyResource('health', 1); UI.showText('Une heure à le réchauffer. Il reprend des couleurs.\n\n−12 énergie · +1 Santé.', [{ text: 'Repartir', action: callback }]); } },
                    { text: 'Continuer en le couvrant', action: () => { if (Math.random() < 0.5) { Game.modifyResource('health', -1); UI.showText('Il va mieux au bout de deux heures. De justesse.\n\n-1 santé.', [{ text: 'Continuer', action: callback }]); } else { const v = Game.killScout('Hypothermie.'); if (v) { Game.modifyResource('morale', -18); UI.showText(`${v} n\'a pas résisté au froid.`, [{ text: 'Continuer', action: () => Events.showQuip(callback) }]); } else callback(); } } },
                ]
            );
        }
    },

    eventBadWater: {
        execute(callback) {
            const hasTablets = Game.hasItem('Comprimés purif.');
            const choices = [];

            if (hasTablets) {
                choices.push({ text: '💊 Purifier avec comprimés (100% sûr — instantané)', action: () => {
                    Game.damageItem('Comprimés purif. eau');
                    Game.addJournalEntry('Comprimés de purification : eau potable en 30 secondes. Investissement validé.');
                    UI.showText(
                        `Vous sortez les comprimés.\n\n30 secondes. L'eau est purifiée.\n\nArgali : "C'est pour ça qu'on achète des comprimés."\nMoustak remplit toutes les gourdes.\n\nAucun risque. Aucun délai.`,
                        [{ text: 'Continuer', action: callback }]
                    );
                } });
            }

            // Boil: always available if stove is in inventory (always is)
            choices.push({ text: '🔥 Faire bouillir (70% sûr — 30 min perdues)', action: () => {
                Game.modifyResource('energy', -6);
                if (Math.random() < 0.70) {
                    Game.addJournalEntry('Eau bouillie. Sûre à 70%. Cette fois, ça a marché.');
                    UI.showText(
                        `Le réchaud crache de la fumée. Dix minutes.\n\nL'eau bout. Elle refroidit.\n\nMoustak la goûte prudemment.\n"Ça a un goût de cendres."\nArgali : "C'est l'odeur du vivant."\n\n70% de chances que ça soit sûr. Cette fois, oui.\n\n−6 énergie`,
                        [{ text: 'Continuer', action: callback }]
                    );
                } else {
                    // Boil failed — mild gastro
                    const alive  = Game.state.party.filter(s => s.alive);
                    const victim = alive[Math.floor(Math.random() * alive.length)];
                    if (victim) {
                        Game.addCondition(victim.name, 'infection', 'mild');
                        Game.modifyResource('morale', -6);
                        Game.addJournalEntry(`Eau bouillie insuffisamment. ${victim.name} : gastro légère. Les 30% mauvais.`);
                        UI.showText(
                            `L'eau avait l'air propre.\n\nCe soir, ${victim.name} passe la nuit à se plaindre.\n\nArgali (embarrassé) : "30% de risque. On était dans les 30%."\n\nComprimés de purification : 0% de risque.\nFaire bouillir : 70%. La différence compte.\n\n[🤒 Infection légère — ${victim.name}]\n−6 énergie · −6 moral`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } else {
                        callback();
                    }
                }
            } });

            choices.push({ text: '⚠ Boire sans traitement (30% sûr — risque élevé)', action: () => {
                const roll = Math.random();
                if (roll < 0.30) {
                    Game.addJournalEntry('Eau non traitée bue. Chanceux — cette fois.');
                    UI.showText(
                        `Moustak boit directement.\n\nTout le monde le regarde.\n\nArgali : "C'est une très mauvaise idée."\nMoustak : "Ça a l'air propre."\n\nCette fois, rien. 30% de chances.\n\nLa prochaine fois, les 70% auront peut-être leur mot à dire.`,
                        [{ text: 'Continuer', action: callback }]
                    );
                } else if (roll < 0.70) {
                    const alive  = Game.state.party.filter(s => s.alive);
                    const victim = alive[Math.floor(Math.random() * alive.length)];
                    if (victim) {
                        Game.addCondition(victim.name, 'infection', 'moderate');
                        Game.modifyResource('health', -1);
                        Game.modifyResource('morale', -10);
                        Game.addJournalEntry(`Eau contaminée. ${victim.name} : gastro-entérite. Erreur évitable.`);
                        UI.showText(
                            `GASTRO-ENTÉRITE\n\nLe lendemain matin, ${victim.name} ne peut pas se lever.\n\nCrampes. Fièvre. Déshydratation naissante.\n\nKana : "L'eau."\nTout le monde le savait.\n\n[🤒 Infection modérée — ${victim.name}]\n−1 santé · −10 moral\n\n⚑ Des comprimés à 30 SEK auraient évité ça.`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } else { callback(); }
                } else {
                    // Severe — 30%
                    Game.modifyResource('health', -1);
                    Game.modifyResource('morale', -15);
                    const alive  = Game.state.party.filter(s => s.alive);
                    const victim = alive[Math.floor(Math.random() * alive.length)];
                    if (victim) {
                        Game.addCondition(victim.name, 'infection', 'severe');
                        Game.addJournalEntry(`Intoxication collective à l'eau. Catastrophe évitable. ${victim.name} : infection sévère.`);
                        UI.showText(
                            `INTOXICATION HYDRIQUE\n\nLa nuit est un cauchemar.\n\nPlusieurs scouts vomissent. ${victim.name} fait 39,5° de fièvre.\n\nSurikat, épuisé, serre les mâchoires.\n"De l'eau purifiée. Trente euros. Trente euros."\n\n[🤒 Infection sévère — ${victim.name}]\n−1 Santé · −15 moral\n\n⚑ Des comprimés à 30 SEK. C'était tout ce qu'il fallait.`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } else { callback(); }
                }
            } });

            choices.push({ text: 'Continuer sans boire (−moral)', action: () => {
                Game.modifyResource('morale', -4);
                Game.addJournalEntry('Source ignorée. La soif va s\'aggraver.');
                UI.showText(
                    `Vous repartez les gourdes presque vides.\n\nMoustak : "On va pas se déshydrater ?"\nArgali : "On cherchera une meilleure source."\n\nLa prochaine source sera peut-être pire.\n\n−4 moral`,
                    [{ text: 'Continuer', action: callback }]
                );
            } });

            UI.showText(
                `EAU DOUTEUSE\n\nUne source. L'eau est trouble. Des traces d'animaux autour.\n\nArgali s'agenouille, renifle.\n"Pas potable sans traitement. Bactéries animales très probables."\nShikari : "On peut pas juste..."\nArgali : "Non."\n\n${hasTablets ? '✓ Comprimés disponibles — option sûre à 100%.' : '⚠ Pas de comprimés. Faire bouillir = 70% sûr seulement.'}`,
                choices
            );
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  10 NEW EVENTS (v2 content overhaul)
    // ══════════════════════════════════════════════════════════════

    // EVENT: Midnight sun (generic)
    eventMidnightSun: {
        execute(callback) {
            UI.showText(
                `SOLEIL DE MINUIT\n\n22h. Le soleil refuse de se coucher. Le ciel est orange et rose. C'est magnifique et profondément déstabilisant.\n\nLes scouts regardent le ciel. Personne n'arrive à dormir.\n\nOurson : "C'est contre nature."\nKana : "C'est magnifique."\nDingo : "Ce sont les deux mêmes choses."`,
                [
                    { text: 'Profiter du spectacle (+10 moral)', action: () => {
                        Game.modifyResource('morale', 10); Game.modifyResource('energy', -5);
                        Game.addJournalEntry('Soleil de minuit. Ça valait une nuit blanche.');
                        UI.showText('Vous regardez le ciel jusqu\'à 1h du matin.\n\nÇa valait la fatigue.\n\n+10 moral · −5 énergie', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Forcer le sommeil (masques, bouchons)', action: () => {
                        Game.modifyResource('morale', -3); Game.modifyResource('energy', 3);
                        UI.showText('Tout le monde se couvre les yeux. Le groupe dort.\n\n"On rate un truc," dit Kana dans le noir.\nPersonne ne répond.\n\n−3 moral · +3 énergie', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Monter la garde (profiter de la lumière)', action: () => {
                        Game.addJournalEntry('Veille au soleil de minuit. Nuit blanche volontaire.');
                        UI.showText('Vous restez éveillés. La lumière ne faiblit pas.\n\nL\'équipe de garde chuchote. Quelqu\'un sort une carte.\n\nRien de changé. Mais tout semble différent.', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    // EVENT: Mosquito cloud (wilderness + lake)
    eventMosquitos: {
        execute(callback) {
            const hasRepellent = Game.hasItem('Répulsif');
            const choices = [];
            if (hasRepellent) {
                choices.push({ text: '🦟 Utiliser le répulsif (répulsif disponible)', action: () => {
                    Game.addJournalEntry('Répulsif anti-moustiques. Victoire totale.');
                    UI.showText('Vous sortez le répulsif.\n\nLe nuage hésite. Recule. Disparaît.\n\nMoustak : "C\'est le meilleur investissement du voyage."\n\n+Rien · Le répulsif a tout sauvé.', [{ text: 'Continuer (indemnes)', action: callback }]);
                } });
            }
            choices.push({ text: 'Subir (pas de répulsif)', action: () => {
                Game.modifyResource('energy', -8); Game.modifyResource('morale', -8);
                Game.addJournalEntry('Nuage de moustiques. On a survécu. Tout juste.');
                UI.showText('Quinze minutes dans le nuage.\n\nShikari ressort avec 47 piqûres. Il les a comptées.\n\n"Je suis 30% moustique maintenant."\n\n−8 énergie · −8 moral', [{ text: 'Continuer (en se grattant)', action: callback }]);
            } });
            choices.push({ text: 'Sprint pour traverser le nuage', action: () => {
                Game.modifyResource('energy', -12);
                Game.addJournalEntry('Sprint à travers le nuage de moustiques.');
                UI.showText('Vous courez. Les moustiques suivent.\n\nVous courez plus vite. Les moustiques suivent plus vite.\n\nFinallement ils renoncent.\n\n−12 énergie', [{ text: 'Continuer (épuisés)', action: callback }]);
            } });
            UI.showText(
                `NUAGE DE MOUSTIQUES\n\nUn nuage. Pas de nuage météo — un nuage de moustiques.\n\nIls arrivent de nulle part. Shikari disparaît dedans littéralement.\n\nMoustak : "Je suis 30% moustique maintenant."`,
                choices
            );
        }
    },

    // EVENT: Sauna invite (town only)
    eventSaunaInvite: {
        execute(callback) {
            UI.showText(
                `INVITATION AU SAUNA\n\nUn vieux Suédois sort de sa ferme. Il pointe son sauna en bois au bord du lac.\n"Bastu ?" dit-il.\n\nPaka : "Il nous invite au sauna."\nSurikat : "On ne connaît pas cet homme."\nPaka : "C'est la Suède. C'est la chose la plus normale du monde."`,
                [
                    { text: 'Accepter (bastu !)', action: () => {
                        Game.modifyResource('morale', 18); Game.modifyResource('health', 1); Game.modifyResource('energy', 5);
                        Game.addJournalEntry('Sauna suédois traditionnel. Le meilleur moment du voyage.');
                        UI.showText('Deux heures de sauna. Lac froid. Sauna. Lac. Sauna.\n\nL\'homme apporte du café et des biscuits.\nIl ne parle pas. Vous non plus.\n\nC\'est la meilleure chose qui soit arrivée depuis Stockholm.\n\n+18 moral · +1 santé · +5 énergie', [{ text: 'Remercier et repartir', action: callback }]);
                    } },
                    { text: 'Refuser poliment', action: () => {
                        UI.showText('Vous refusez poliment. L\'homme hoche la tête, bienveillant.\n\nOurson regardera en arrière pendant encore 500 mètres.', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    // EVENT: Wolf tracks (wilderness + mountain)
    eventWolfTracks: {
        execute(callback) {
            const hasJumelles = Game.hasItem('Jumelles');
            const choices = [
                { text: 'Faire du bruit (les éloigner)', action: () => {
                    Game.modifyResource('morale', -3);
                    Game.addJournalEntry('Traces de loup. On a fait du bruit. On n\'a rien vu.');
                    UI.showText('Vous criez, tapez sur les casseroles.\n\nRien. La forêt absorbe le bruit.\n\nArgali : "Ils sont partis."\nAlpaga : "Ou ils nous regardent."\n\n−3 moral (nerfs)', [{ text: 'Continuer', action: callback }]);
                } },
            ];
            if (hasJumelles) {
                choices.push({ text: '🔭 Observer en silence (jumelles disponibles)', action: () => {
                    if (Math.random() < 0.5) {
                        Game.modifyResource('morale', 15);
                        Game.addJournalEntry('Deux loups gris aperçus dans les pins. Moment rare.');
                        UI.showText('Vous les apercevez au loin.\n\nDeux silhouettes grises dans les pins. Elles vous regardent.\n\nPuis elles disparaissent.\n\n+15 moral', [{ text: 'Continuer (silencieux)', action: callback }]);
                    } else {
                        Game.modifyResource('morale', 5);
                        Game.addJournalEntry('Observation avec jumelles. Les loups sont déjà loin.');
                        UI.showText('Vous scrutez la forêt.\n\nRien. Ils sont déjà loin.\n\nMais ils étaient là.\n\n+5 moral', [{ text: 'Continuer', action: callback }]);
                    }
                } });
            }
            choices.push({ text: 'Faire un détour rapide', action: () => {
                Game.modifyResource('energy', -8);
                Game.addJournalEntry('Détour pour éviter la zone du loup.');
                UI.showText('Vous contournez. Une heure de plus.\n\nPersonne ne se plaint.\n\n−8 énergie', [{ text: 'Continuer', action: callback }]);
            } });
            UI.showText(
                `TRACES DE LOUP\n\nArgali s'agenouille. Empreintes fraîches dans la boue.\n\nGrandes. Profondes. Moins d'une heure.\n\nArgali : "Loup gris. Un, peut-être deux."\n\nLong silence.\n\nAlpaga : "Les loups attaquent les humains ?"\nArgali : "Rarement."\nAlpaga : "Rarement."`,
                choices
            );
        }
    },

    // EVENT: Thick fog (mountain)
    eventFoggedIn: {
        execute(callback) {
            UI.showText(
                `BROUILLARD ÉPAIS\n\nZéro visibilité. Le brouillard descend en 10 minutes. Le sentier disparaît.\n\nSurikat : "On ne bouge pas tant que ça ne se lève pas."\nAlpaga : "Je peux suivre le terrain."\nArgali : "Dans ce brouillard, 'le terrain' c'est le vide."`,
                [
                    { text: 'Attendre que ça se lève', action: () => {
                        Game.modifyResource('energy', -10);
                        Game.addJournalEntry('Bloqués par le brouillard. 2h d\'attente.');
                        UI.showText('Deux heures. Assis. On attend.\n\nLe brouillard se lève d\'un coup, révélant le sentier à 3 mètres.\n\nOurson : "On était à 3 mètres du chemin."\nArgali : "Exactement."\n\n−10 énergie', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Avancer prudemment', action: () => {
                        if (Math.random() < 0.5) {
                            Game.modifyResource('energy', -15);
                            Game.addJournalEntry('Progression dans le brouillard. On a réussi.');
                            UI.showText('Vous avancez lentement, main dans la main.\n\nÇa prend trois fois plus de temps.\n\nMais vous traversez.\n\n−15 énergie', [{ text: 'Continuer', action: callback }]);
                        } else {
                            Game.modifyResource('health', -1); Game.modifyResource('energy', -15);
                            Game.addJournalEntry('Blessure dans le brouillard. Mauvaise idée.');
                            UI.showText('Quelqu\'un glisse dans le brouillard.\n\nRien de grave. Mais ça fait mal.\n\n−15 énergie · −1 santé', [{ text: 'Continuer', action: callback }]);
                        }
                    } },
                    { text: 'Laisser Argali guider (spécialiste terrain)', action: () => {
                        Game.modifyResource('energy', -12);
                        Game.addJournalEntry('Argali a guidé le groupe dans le brouillard. Aucune perte.');
                        UI.showText('Argali s\'arrête. Écoute. Teste le sol du pied.\n\nPuis il avance.\n\nLe groupe suit sans un mot. Vingt scouts dans le brouillard.\n\nIl ne se trompe pas une seule fois.\n\n−12 énergie · Sécurité totale', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    // EVENT: Allemansrätten (wilderness)
    eventAllemansratten: {
        execute(callback) {
            UI.showText(
                `L'ALLEMANSRÄTTEN\n\nUn fermier sort de nulle part. Il n'est pas content.\n\n"Det är min mark !" (C'est ma terre !)\n\nArgali lève la main. "Allemansrätten. On a le droit."\n\nLe fermier : "..."\nArgali : "Le droit de passage suédois. C'est dans la constitution."`,
                [
                    { text: 'Laisser Argali gérer', action: () => {
                        Game.modifyResource('morale', 6);
                        Game.addJournalEntry('Argali a cité la constitution suédoise à un fermier. Personne n\'était prêt.');
                        UI.showText('Argali parle. Le fermier fronce les sourcils.\nArgali cite un article.\nLe fermier hoche la tête. Grommelle. Repart.\n\n"Il a compris," dit Argali.\n"T\'as cité la constitution ?" dit Dingo.\n"Article 12."\n\n+6 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'S\'excuser et faire un détour', action: () => {
                        Game.modifyResource('energy', -8);
                        Game.addJournalEntry('Détour par respect, même si Argali avait le droit.');
                        UI.showText('Vous faites un détour de 45 minutes.\n\nArgali : "On avait le droit."\nSurikat : "On a préféré la paix."\n\n−8 énergie', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Faire demi-tour complètement', action: () => {
                        Game.modifyResource('energy', -15);
                        UI.showText('Demi-tour. Retour sur nos pas.\n\nArgali range sa constitution mentale en soupirant.\n\n−15 énergie', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    // EVENT: Cold snap (mountain)
    eventColdSnap: {
        execute(callback) {
            const hasWarmLayer = Game.hasItem('Couche supplémentaire');
            UI.showText(
                `COUP DE FROID BRUTAL\n\n3h du matin. La température chute. Dingo se réveille les dents qui claquent.\n\nLa montagne ne prévient pas.\n\nSurikat évalue le groupe. "Certains n'ont pas assez chaud."`,
                [
                    { text: 'Se serrer les uns contre les autres', action: () => {
                        Game.modifyResource('energy', -5);
                        Game.addJournalEntry('Nuit froide en montagne. Solidarité thermique.');
                        UI.showText('Vingt scouts dans cinq tentes trop petites.\n\nChaleur humaine. Odeur de chaussettes.\n\nTout le monde survit.\n\n−5 énergie', [{ text: 'Continuer', action: callback }]);
                    } },
                    hasWarmLayer
                        ? { text: '🧥 Distribuer les couches supplémentaires (disponibles)', action: () => {
                            Game.modifyResource('health', 1);
                            Game.addJournalEntry('Couches supplémentaires distribuées. Achat visionnaire.');
                            UI.showText('Vous sortez les couches laine.\n\nLe groupe les enfile. La nuit est froide mais gérée.\n\nSurikat : "Bonne décision d\'achat."\n\n+1 santé', [{ text: 'Continuer', action: callback }]);
                          } }
                        : { text: 'Brûler plus de bois (pas de couches supp.)', action: () => {
                            Game.modifyResource('health', -1);
                            Game.addJournalEntry('Nuit froide. Manque de couches. Quelqu\'un tombe malade.');
                            UI.showText('Le feu ne suffisait pas.\n\nAu matin, deux scouts toussent.\n\n−1 santé · Rappel : acheter des couches à la prochaine ville', [{ text: 'Continuer', action: callback }]);
                          } },
                ]
            );
        }
    },

    // EVENT: Blueberry field (wilderness)
    eventBlueberryField: {
        execute(callback) {
            UI.showText(
                `CHAMP DE MYRTILLES\n\nLe sentier disparaît sous les myrtilles.\n\nPas quelques myrtilles. Un champ entier. À perte de vue.\n\nKana s'agenouille et en mange une.\n"Sucrées."\n\nIl en mange dix.\n"Encore plus sucrées."`,
                [
                    { text: 'Cueillir intensément (15 min)', action: () => {
                        Game.modifyResource('food', 5); Game.modifyResource('morale', 10);
                        Game.addJournalEntry('Cueillette de myrtilles. 15 minutes. Bonne récolte.');
                        UI.showText('Tout le monde sort un récipient. Sachets, bonnets, mains.\n\nQuinze minutes de silence productif.\n\nKana est violet des mains au menton.\n\n+5 kg · +10 moral', [{ text: 'Continuer (les mains bleues)', action: callback }]);
                    } },
                    { text: 'Cueillir vite (5 min)', action: () => {
                        Game.modifyResource('food', 3); Game.modifyResource('morale', 4);
                        Game.addJournalEntry('Passage rapide dans les myrtilles.');
                        UI.showText('Cinq minutes. Ce qu\'on peut.\n\nPas mal quand même.\n\n+3 kg · +4 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Continuer sans s\'arrêter', action: () => {
                        Game.modifyResource('morale', -3);
                        UI.showText('Vous passez devant les myrtilles sans vous arrêter.\n\nKana les regarde partir en silence.\n\nLongtemps.\n\n−3 moral (regrets)', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    // EVENT: Paka's tomahawk lost (generic)
    eventKnifeLost: {
        execute(callback) {
            UI.showText(
                `LE TOMAHAWK DE PAKA\n\nPaka s'arrête.\n\n"Où est mon tomahawk ?"\n\nLong silence.\n\n"Mon. Tomahawk."\n\nTout le monde recule d'un pas.`,
                [
                    { text: 'Chercher ensemble (30 min)', action: () => {
                        Game.modifyResource('energy', -8);
                        if (Math.random() < 0.7) {
                            Game.modifyResource('morale', 5);
                            Game.addJournalEntry('Tomahawk de Paka retrouvé. Paka satisfait. Tout va bien.');
                            UI.showText('Trente minutes de recherche collective.\n\nOcelot le trouve coincé entre deux pierres à 200 mètres en arrière.\n\nPaka reprend le tomahawk.\nPaka ne dit pas merci.\nPaka reprend la marche.\n\n+5 moral · −8 énergie', [{ text: 'Continuer', action: callback }]);
                        } else {
                            Game.modifyResource('morale', -10);
                            Game.addJournalEntry('Tomahawk de Paka perdu. Ambiance définitivement tendue.');
                            UI.showText('Trente minutes de recherche.\n\nRien.\n\nPaka regarde le groupe. Le groupe regarde ses pieds.\n\nPaka repart sans un mot. C\'est pire que les cris.\n\n−10 moral · −8 énergie', [{ text: 'Continuer', action: callback }]);
                        }
                    } },
                    { text: 'Continuer sans (Paka furieux)', action: () => {
                        Game.modifyResource('morale', -8);
                        Game.addJournalEntry('On a laissé le tomahawk. Paka ne l\'oubliera pas.');
                        UI.showText('Le groupe repart sans chercher.\n\nPaka marche 5 mètres derrière tout le monde pendant 3 heures.\n\nNul n\'ose lui parler.\n\n−8 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Accuser quelqu\'un (humour)', action: () => {
                        const scouts = Game.state.party.filter(s => s.alive);
                        const accused = scouts[Math.floor(Math.random() * scouts.length)];
                        Game.modifyResource('morale', 3);
                        Game.addJournalEntry(`${accused ? accused.name : 'Ocelot'} accusé du tomahawk. Innocent mais marqué à vie.`);
                        UI.showText(`Dingo pointe ${accused ? accused.name : 'Ocelot'} au hasard.\n\n"C'est lui."\n\n${accused ? accused.name : 'Ocelot'} : "C'est faux !"\nPaka regarde ${accused ? accused.name : 'Ocelot'}.\nLong silence.\n"Je te surveille."\n\nTension comique. Le tomahawk est toujours perdu.\n\n−5 moral (${accused ? accused.name : 'Ocelot'}) · +8 moral (les autres)`, [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    // EVENT: Morning dew (generic, always positive)
    eventMorningDew: {
        execute(callback) {
            Game.modifyResource('morale', 8);
            Game.addJournalEntry('Rosée du matin. Ourson a dit que c\'était beau. Personne n\'a su quoi répondre.');
            UI.showText(
                `ROSÉE DU MATIN\n\nLe camp sent la résine et la rosée.\n\nLes toiles de tentes brillent. Le ciel est d'un bleu parfait. Le café du matin est la chose la plus réelle qui existe.\n\nOurson, pour la première fois depuis 6 jours : "C'est beau."\n\nPersonne ne sait quoi dire.`,
                [{ text: 'Repartir (le cœur un peu plus léger)', action: callback }]
            );
        }
    },

    // ─── Conversations (scout vs scout dialogue with choices) ───
    getConversationPool() {
        return [
            this.convOursonVsSurikat,
            this.convRationsDebate,
            this.convWhoLeads,
            this.convHomesicknessTalk,
            this.convPakaVsMoustak,
            this.convDingoMonologue,
            this.convJaguaroundiRations,
            this.convAlpagaEpuise,
        ];
    },

    triggerConversation(state, callback) {
        const pool = this.getConversationPool();
        const conv = pool[Math.floor(Math.random() * pool.length)];
        conv.execute(callback);
    },

    convOursonVsSurikat: {
        execute(callback) {
            UI.showText(
                `PAUSE OU CONTINUER ?\n\nOurson s'arrête. "J'en peux plus. On fait une pause."\nSurikat : "On a encore 2 heures de lumière."\nOurson : "Ma cheville."\nSurikat : "Tu dis ça depuis le jour 1."`,
                [
                    { text: 'Soutenir Ourson (pause 10 min)', action: () => { Game.modifyResource('morale', 6); Game.modifyResource('energy', 3); Game.addJournalEntry('Pause demandée par Ourson. Courte.'); UI.showText('Le groupe s\'assoit 10 minutes. Ourson boude moins.\n\n+6 moral, +3 énergie.', [{ text: 'Repartir', action: callback }]); } },
                    { text: 'Soutenir Surikat (on continue)', action: () => { Game.modifyResource('morale', -4); Game.modifyResource('energy', -5); Game.addJournalEntry('Marche forcée. Ourson râle.'); UI.showText('On repart. Ourson traîne les pieds.\n\n-4 moral, -5 énergie.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Compromis (pause 5 min)', action: () => { Game.modifyResource('morale', 4); Game.addJournalEntry('Compromis : courte pause.'); UI.showText('Cinq minutes. Pas plus. Tout le monde accepte.\n\n+4 moral.', [{ text: 'Repartir', action: callback }]); } },
                ]
            );
        }
    },

    convRationsDebate: {
        execute(callback) {
            UI.showText(
                `RATIONS\n\nMalamut : "J'ai faim. On pourrait manger un peu plus."\nSurikat : "Les réserves doivent tenir jusqu\'à Mora."\nJaguaroundi : "Moi je garde mon paquet pour moi."`,
                [
                    { text: 'Rester sur les rations actuelles', action: () => { Game.modifyResource('morale', -3); UI.showText('Surikat l\'emporte. Les rations restent inchangées.\n\nMalamut boude. -3 moral.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Une ration bonus ce soir', action: () => { Game.modifyResource('food', -6); Game.modifyResource('morale', 8); UI.showText('Vous décidez d\'une ration bonus au camp.\n\n-6 kg, +8 moral.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Rappeler que tout le monde partage', action: () => { Game.modifyResource('morale', 5); UI.showText('"On partage tout. C\'est la règle." Jaguaroundi range son paquet.\n\n+5 moral.', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    convWhoLeads: {
        execute(callback) {
            UI.showText(
                `QUI CONDUIT ?\n\nArgali et Paka ne sont pas d\'accord sur la direction.\nArgali : "La carte dit par là."\nPaka : "Mon instinct dit autre chose."\nLe groupe attend votre arbitrage.`,
                [
                    { text: 'Suivre Argali (carte — fiable)', action: () => {
                        Game.modifyResource('energy', -4);
                        Game.modifyResource('morale', 4);
                        Game.addJournalEntry('Direction : Argali. La carte avait raison. On économise du temps.');
                        UI.showText('Argali avait raison. Chemin direct, pas de détour.\n\nPaka hausse les épaules. "La carte gagne."\n\n−4 énergie (délibération) · +4 moral (efficacité)', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Suivre Paka (instinct — risqué)', action: () => {
                        if (Math.random() < 0.7) {
                            Game.modifyResource('energy', -14);
                            Game.modifyResource('morale', -5);
                            Game.addJournalEntry('Paka s\'est trompé. Une heure de marche inutile dans les ronces.'); 
                            UI.showText('Mauvais chemin. Ronces. Terrain détrempé.\n\nUne heure pour retrouver le sentier.\n\nPaka : "L\'instinct, c\'est pas une science."\nArgali (en silence) : "Non. En effet."\n\n−14 énergie · −5 moral', [{ text: 'Continuer', action: callback }]);
                        } else {
                            Game.modifyResource('morale', 10);
                            Game.modifyResource('energy', -2);
                            Game.addJournalEntry('Paka avait raison. Raccourci trouvé. Argali prend des notes.'); 
                            UI.showText('Paka avait raison. Un raccourci que la carte ne montre pas.\n\nArgali s\'arrête. Regarde la carte. Regarde Paka.\nNote quelque chose en silence.\n\n+10 moral · −2 énergie', [{ text: 'Continuer', action: callback }]);
                        }
                    } },
                    { text: 'Voter à main levée (démocratie)', action: () => {
                        Game.modifyResource('energy', -6);
                        Game.addJournalEntry('Vote pour la direction. Démocratie scoute lente mais juste.');
                        UI.showText('Le vote donne 11-9. On part dans la direction choisie.\n\nArgali et Paka regardent leurs pieds respectifs.\n\n−6 énergie (temps perdu en débat)', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    convHomesicknessTalk: {
        execute(callback) {
            UI.showText(
                `MAL DU PAYS\n\nUn scout pleure en silence. Kana s\'approche.\nKana : "Tu veux en parler ?"\nLe scout : "Je veux juste rentrer."`,
                [
                    { text: 'Laisser Kana gérer', action: () => { Game.modifyResource('morale', 10); UI.showText('Kana reste à ses côtés. Quelques minutes plus tard, le scout se ressaisit.\n\n+10 moral.', [{ text: 'Repartir', action: callback }]); } },
                    { text: 'Rappeler l\'objectif (Storlien)', action: () => { Game.modifyResource('morale', 2); UI.showText('"On va jusqu\'à Storlien. Ensemble." Le scout acquiesce.\n\n+2 moral.', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Ignorer', action: () => { Game.modifyResource('morale', -5); UI.showText('Le groupe continue. Le scout reste en retrait.\n\n-5 moral.', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    convPakaVsMoustak: {
        execute(callback) {
            UI.showText(
                `RYTHME D'ENFER\n\nPaka marche vite. Très vite. Moustak est à 50 mètres derrière.\n\nMoustak : "Attendez !"\nPaka ne ralentit pas.\nShikra : "Paka. Moustak."\nPaka (sans se retourner) : "Il peut suivre."`,
                [
                    { text: 'Demander à Paka de ralentir', action: () => {
                        Game.modifyResource('morale', 6); Game.modifyResource('energy', -3);
                        Game.addJournalEntry('Paka a ralenti pour Moustak. Solidarité forcée mais réelle.');
                        UI.showText('Paka s\'arrête. Se retourne. Regarde Moustak arriver.\n\nIl ne dit rien.\nMais il attend.\n\nLe groupe reste ensemble.\n\n+6 moral · −3 énergie (rythme cassé)', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Laisser Moustak se débrouiller', action: () => {
                        Game.modifyResource('morale', -5); Game.modifyResource('energy', 3);
                        Game.addJournalEntry('Moustak laissé derrière. Il a rattrapé. Mais il s\'en souvient.');
                        UI.showText('Moustak rattrape. Il met 20 minutes.\n\nIl ne dit rien non plus.\n\nMais il se souvient.\n\n−5 moral · +3 énergie (bon rythme)', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Porter le sac de Moustak', action: () => {
                        Game.modifyResource('morale', 10); Game.modifyResource('energy', -10);
                        Game.addJournalEntry('Quelqu\'un a porté le sac de Moustak. Épuisant. Bien.');
                        UI.showText('Dingo prend le sac de Moustak sans demander.\n\nMousetak marche plus vite.\n\nPaka regarde en arrière. Hochement de tête imperceptible.\n\n+10 moral · −10 énergie (Dingo épuisé)', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    convDingoMonologue: {
        execute(callback) {
            UI.showText(
                `VOIX OFF\n\nDingo marche en parlant à voix haute. Il narre.\n\n"Jour 6. Le groupe avance. Les corps s'habituent. Les esprits moins."\n\nOurson : "Tu fais quoi ?"\nDingo : "Je narre."\nOurson : "T'es dans un livre ?"\nDingo : "On est tous dans un livre, Ourson."`,
                [
                    { text: 'L\'écouter', action: () => {
                        Game.modifyResource('morale', 5);
                        Game.addJournalEntry('Dingo a narré le voyage pendant 20 minutes. Personne n\'a demandé qu\'il s\'arrête.');
                        UI.showText('Il continue pendant 20 minutes.\n\nIl est plutôt bon.\n\nMême Ourson finit par écouter.\n\n+5 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'L\'interrompre (concentration)', action: () => {
                        Game.modifyResource('morale', -2); Game.modifyResource('energy', 2);
                        UI.showText('"Dingo. Stop."\n\nDingo s\'arrête. Regarde ses notes mentales.\n\n"Chapitre 6. L\'interruption."\n\nIl continue quand même en chuchotant.\n\n−2 moral · +2 énergie', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Commencer à narrer soi-même', action: () => {
                        Game.modifyResource('morale', 8);
                        Game.addJournalEntry('Dingo et le chef ont narré en duo. Moment absurde et magnifique.');
                        UI.showText('"Jour 6. Le chef intervient dans le récit. Développement inattendu."\n\nDingo s\'arrête. Vous regarde.\n\n"...Bonne structure narrative."\n\nVous narrez ensemble pendant une heure. Le groupe est aux larmes.\n\n+8 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    convJaguaroundiRations: {
        execute(callback) {
            UI.showText(
                `FLAGRANT DÉLIT\n\nSurikat ouvre son sac de rations. Il manque deux barres.\n\nIl regarde Jaguaroundi.\nJaguaroundi regarde ailleurs.\nSurikat : "Jaguaroundi."\nJaguaroundi : "Je gardais pour plus tard. Pour le groupe."\n\nPersonne ne croit ça.`,
                [
                    { text: 'Punir (rations réduites)', action: () => {
                        Game.modifyResource('morale', -5);
                        Game.addJournalEntry('Jaguaroundi puni pour vol de rations. Ambiance.');
                        UI.showText('Jaguaroundi mange la moitié des autres pendant deux jours.\n\nIl ne se plaint pas.\nIl mange plus lentement. En regardant les autres.\n\n−5 moral général', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Pardonner une fois', action: () => {
                        Game.modifyResource('morale', 3);
                        Game.addJournalEntry('Jaguaroundi pardonné une fois. Tout le monde a noté "une fois".');
                        UI.showText('"Une fois, Jaguaroundi. Une fois."\n\nJaguaroundi hoche la tête avec une sincérité suspecte.\n\nTout le monde a bien entendu "une fois".\n\n+3 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Faire rembourser (barres rendues)', action: () => {
                        Game.modifyResource('food', 5);
                        Game.addJournalEntry('Jaguaroundi a rendu les barres. Justice scoute.');
                        UI.showText('Jaguaroundi sort deux barres de sa poche.\n\nElles étaient là tout ce temps.\n\nSurikat les reprend. Ne dit rien.\n\n+5 nourriture · Transaction clôturée', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    convAlpagaEpuise: {
        execute(callback) {
            UI.showText(
                `L'IMPOSSIBLE\n\nAlpaga s'arrête.\n\nPas de ralentissement. Pas d'avertissement. Il s'arrête.\n\nAlpaga ne s'arrête jamais.\n\nIl s'assoit sur une pierre et regarde ses pieds.\n\n"Je... j'ai besoin d'une minute."\n\nTout le monde se fige. Le monde s'arrête. Les oiseaux ne chantent plus.`,
                [
                    { text: 'Pause de 10 minutes (tout le monde)', action: () => {
                        Game.modifyResource('morale', 8); Game.modifyResource('energy', 5);
                        Game.addJournalEntry('Alpaga s\'est arrêté. Fin du monde confirmée. 10 min de pause.');
                        UI.showText('Tout le monde s\'assoit.\n\nPersonne ne dit "Alpaga s\'est arrêté" à voix haute mais tout le monde y pense.\n\n10 minutes.\nAlpaga se lève. Repart.\n\nNormal. Juste normal.\n\n+8 moral · +5 énergie', [{ text: 'Repartir', action: callback }]);
                    } },
                    { text: 'Alpaga repart avant tout le monde', action: () => {
                        Game.modifyResource('morale', 12); Game.modifyResource('energy', -3);
                        Game.addJournalEntry('Alpaga est reparti le premier. L\'ordre naturel restauré.');
                        UI.showText('Trois minutes.\n\nAlpaga se lève.\n\nIl repart AVANT tout le monde.\n\nL\'ordre est restauré. L\'univers reprend son souffle.\n\n+12 moral · −3 énergie (les autres ont couru pour suivre)', [{ text: 'Repartir', action: callback }]);
                    } },
                    { text: 'S\'asseoir avec lui (sans rien dire)', action: () => {
                        Game.modifyResource('morale', 15); Game.modifyResource('energy', -8);
                        Game.addJournalEntry('Moment rare : assis avec Alpaga. En silence.');
                        UI.showText('Vous vous asseyez à côté d\'Alpaga.\n\nSans rien dire.\n\nLe groupe s\'assoit aussi. En silence.\n\nSeize scouts assis dans la montagne à regarder le même horizon.\n\nAlpaga : "Merci."\n\nC\'est tout.\n\n+15 moral · −8 énergie (longue pause)', [{ text: 'Repartir (ensemble)', action: callback }]);
                    } },
                ]
            );
        }
    },

    // ─── NPC encounters (on-the-trail dialogue + optional barter) ───
    getNPCPool() {
        return [
            this.npcSamiTrader,
            this.npcOtherHikers,
            this.npcRanger,
            this.npcLocalBiker,
            this.npcOldFarmer,
            this.npcSchoolScouts,
            this.npcNaturePhotographer,
            this.npcLostTourist,
        ];
    },

    triggerNPC(state, callback) {
        const pool = this.getNPCPool();
        const npc = pool[Math.floor(Math.random() * pool.length)];
        npc.execute(callback);
    },

    npcSamiTrader: {
        execute(callback) {
            UI.showText(
                `ÉLEVEUR SAMI\n\nUn homme avec un petit troupeau de rennes s'approche. Il propose du fromage séché et des chaussettes en laine en échange de nourriture ou d'équipement.\n\n"Échange ?" dit-il en suédois.`,
                [
                    { text: 'Échanger 8 kg nourriture → fromage + moral', action: () => {
                        if (Game.state.food >= 8) {
                            Game.modifyResource('food', -3); Game.modifyResource('morale', 10); // give 8 kg, receive 5 kg cheese → net −3 kg
                            Game.addJournalEntry('Échange avec un éleveur Sami. Fromage et chaleur humaine.');
                            UI.showText('Vous échangez de la nourriture contre du fromage et des histoires.\n\n−8 kg donnés, +5 kg fromage reçus (net −3 kg) · +10 moral.', [{ text: 'Continuer', action: callback }]);
                        } else {
                            UI.showText('Pas assez de nourriture pour échanger.', [{ text: 'Refuser poliment', action: () => Events.npcSamiTrader.execute(callback) }]);
                        }
                    } },
                    { text: 'Refuser poliment et continuer', action: () => { UI.showText('Vous saluez et repartez. L\'homme hoche la tête.\n\nRien à échanger.', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    npcOtherHikers: {
        execute(callback) {
            UI.showText(
                `AUTRES RANDONNEURS\n\nUn groupe de Suédois croise votre chemin. Ils ont des sacs légers et sourient.\n\n"Trail magic !" disent-ils. Ils offrent du chocolat et des fruits secs.`,
                [
                    { text: 'Accepter (trail magic)', action: () => { Game.modifyResource('food', 4); Game.modifyResource('morale', 12); Game.addJournalEntry('Trail magic : chocolat et fruits secs des randonneurs.'); UI.showText('Vous partagez un moment. Le moral remonte.\n\n+4 kg, +12 moral.', [{ text: 'Remercier et repartir', action: callback }]); } },
                    { text: 'Refuser (fierté)', action: () => { Game.modifyResource('morale', -2); UI.showText('Vous refusez. Les Suédois haussent les épaules, bienveillants.\n\n-2 moral (Ourson voulait le chocolat).', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    npcRanger: {
        execute(callback) {
            UI.showText(
                `GARDIEN DE RÉSERVE\n\nUn ranger en uniforme vérifie vos permis. Il consulte sa carte et vous indique un raccourci sûr.\n\n"Évitez la zone à l\'est. Éboulement la semaine dernière."`,
                [
                    { text: 'Suivre son conseil', action: () => { Game.modifyResource('energy', 5); Game.addJournalEntry('Conseil du ranger : raccourci sûr.'); UI.showText('Vous prenez le chemin indiqué. Plus long mais sûr.\n\n+5 énergie (moins de stress).', [{ text: 'Continuer', action: callback }]); } },
                    { text: 'Le remercier et garder notre route', action: () => { UI.showText('Vous gardez votre itinéraire. Le ranger note vos noms.\n\nRien ne change.', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    npcLocalBiker: {
        execute(callback) {
            UI.showText(
                `CYCLISTE EN PANNE\n\nUn homme pousse son vélo. La chaîne a cassé. Il propose une carte détaillée en échange de nourriture pour tenir jusqu\'au prochain village.`,
                [
                    { text: 'Donner 2 kg nourriture → carte', action: () => {
                        if (Game.state.food >= 2) {
                            Game.modifyResource('food', -2); Game.addJournalEntry('Carte détaillée obtenue d\'un cycliste.');
                            UI.showText('Il vous donne une carte avec des points d\'eau et des abris.\n\n-2 kg. Carte utile.', [{ text: 'Continuer', action: callback }]);
                        } else {
                            UI.showText('Pas assez de nourriture.', [{ text: 'Refuser', action: () => Events.npcLocalBiker.execute(callback) }]);
                        }
                    } },
                    { text: 'Refuser', action: () => { UI.showText('Vous refusez. Il repart en poussant son vélo.\n\nRien.', [{ text: 'Continuer', action: callback }]); } },
                ]
            );
        }
    },

    npcOldFarmer: {
        execute(callback) {
            UI.showText(
                `FERMIER SUÉDOIS\n\nUne ferme rouge au bord du chemin. Un vieil homme regarde le groupe depuis son portail.\n\nIl rentre sans rien dire. Il ressort avec un panier.\n\nLégumes frais. Pommes de terre. Un chou.\n\n"Scouts ?" Il prononce le mot en suédois.\nArgali : "Oui."\nL'homme hoche la tête.`,
                [
                    { text: 'Accepter avec gratitude', action: () => {
                        Game.modifyResource('food', 10); Game.modifyResource('morale', 10);
                        Game.addJournalEntry('Un fermier suédois a nourri seize scouts étrangers sans demander quoi que ce soit en retour.');
                        UI.showText('Vous acceptez le panier.\n\nL\'homme retourne dans sa ferme sans attendre de remerciements.\n\nKana : "Seize étrangers. Il n\'a pas hésité."\n\n+10 kg · +10 moral', [{ text: 'Repartir (touchés)', action: callback }]);
                    } },
                    { text: 'Refuser poliment', action: () => {
                        UI.showText('Vous refusez.\n\nL\'homme regarde le panier. Vous regarde.\nHausse les épaules.\n\nOurson le regarde partir avec des pommes de terre.\n\nOurson ne pardonnera jamais cette décision.', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    npcSchoolScouts: {
        execute(callback) {
            UI.showText(
                `JEUNES SCOUTS\n\nUn groupe de scouts suédois. Huit ou neuf ans. Sacs colorés, chants, drapeaux.\n\nIls voient votre groupe et s'arrêtent.\n\nL'un d'eux regarde Ocelot et dit quelque chose en suédois.\nArgali traduit lentement : "Il dit que vous avez l'air de vrais aventuriers."\n\nOcelot se redresse.`,
                [
                    { text: 'Leur parler (partager l\'expérience)', action: () => {
                        Game.modifyResource('morale', 12); Game.modifyResource('energy', 5);
                        Game.addJournalEntry('Rencontre avec de jeunes scouts suédois. Ils nous ont vus comme des héros.');
                        UI.showText('Vous parlez pendant 15 minutes.\n\nIls posent des questions en suédois. Argali traduit.\nVos scouts répondent avec une fierté qui n\'était plus là depuis deux jours.\n\n+12 moral · +5 énergie', [{ text: 'Repartir (ragaillardis)', action: callback }]);
                    } },
                    { text: 'Poser pour une photo collective', action: () => {
                        Game.modifyResource('morale', 8);
                        Game.addJournalEntry('Photo avec les jeunes scouts suédois. Quelque chose de vrai.');
                        UI.showText('Vingt scouts. Huit petits. Un appareil photo.\n\nLe chef des petits dit quelque chose.\nArgali : "Il dit \'merci d\'être venu en Suède\'."\n\n+8 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Continuer sans s\'arrêter', action: () => {
                        UI.showText('Vous saluez en passant.\n\nLes petits vous regardent partir.\nL\'un d\'eux agite la main très longtemps.\n\nOcelot se retourne trois fois.', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    npcNaturePhotographer: {
        execute(callback) {
            UI.showText(
                `PHOTOGRAPHE NATURE\n\nUn homme avec un téléobjectif sort d'un buisson. Il a l'air de quelqu'un qui vit dans les forêts.\n\n"Elk, two km north. Big one. Don't go that way."\n\nArgali traduit : "Élan énorme à 2 km au nord. Évitez."\n\nPaka : "On y va."\nArgali : "...Il a dit 'évitez'."`,
                [
                    { text: 'Suivre son conseil (éviter l\'élan)', action: () => {
                        Game.modifyResource('energy', 5);
                        Game.addJournalEntry('Conseil du photographe : élan géant évité au nord.');
                        UI.showText('Vous contournez. Aucun élan.\n\nÀ 2 km, on entend un bruit sourd dans les arbres.\n\nPaka : "C\'était quoi ?"\nArgali : "L\'élan."\nPaka : "..."\n\n+5 énergie (pas d\'incident)', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Aller voir quand même (Paka gagne)', action: () => {
                        if (Math.random() < 0.8) {
                            Game.modifyResource('energy', -10);
                            Game.addJournalEntry('Rencontre avec l\'élan. Fuite précipitée.');
                            UI.showText('L\'élan est effectivement énorme.\n\nIl charge.\n\nVous courez très vite pendant très longtemps.\n\n−10 énergie · Paka était impressionné', [{ text: 'Continuer', action: callback }]);
                        } else {
                            Game.modifyResource('morale', 15);
                            Game.addJournalEntry('Élan géant observé à distance. Moment rare.');
                            UI.showText('L\'élan est là. Il ne charge pas.\n\nIl vous regarde depuis 20 mètres.\n\nVingt scouts. Un élan. Silence absolu.\n\n+15 moral', [{ text: 'Continuer (émerveillés)', action: callback }]);
                        }
                    } },
                    { text: 'Lui offrir de la nourriture pour plus d\'infos', action: () => {
                        if (Game.state.food >= 8) {
                            Game.modifyResource('food', -8);
                            Game.modifyResource('energy', 8);
                            Game.addJournalEntry('Infos de terrain obtenues du photographe. Investissement utile.');
                            UI.showText('Il mange votre nourriture. Parle pendant 20 minutes.\n\nSources d\'eau, abris, sentiers évités.\n\nL\'information vaut le prix.\n\n−8 nourriture · +8 énergie (prochaine étape optimisée)', [{ text: 'Continuer', action: callback }]);
                        } else {
                            UI.showText('Pas assez de nourriture à offrir.\n\nIl repart dans ses buissons.', [{ text: 'Continuer', action: callback }]);
                        }
                    } },
                ]
            );
        }
    },

    npcLostTourist: {
        execute(callback) {
            UI.showText(
                `TOURISTE PERDU\n\nUn Allemand avec une valise à roulettes. Une valise à roulettes. Dans la forêt.\n\nIl montre sa carte. Elle est de Berlin.\n\n"Stockholm ?" dit-il.\n\nDingo se retourne vers le groupe : "Stockholm est à 400 km d'ici."`,
                [
                    { text: 'L\'aider avec votre carte', action: () => {
                        Game.modifyResource('morale', 6);
                        Game.addJournalEntry('On a aidé un Allemand perdu avec une valise dans une forêt suédoise. Le voyage prend du sens.');
                        UI.showText('Vous sortez votre carte. Argali explique en anglais.\n\nL\'homme comprend.\n\nIl regarde sa valise. Regarde la forêt. Regarde la carte.\n\n"Danke." Il repart en sens inverse en tirant sa valise.\n\n+6 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'Lui indiquer la direction générale', action: () => {
                        Game.modifyResource('morale', 3);
                        UI.showText('Vous lui pointez le sud. Général. Approximatif.\n\nIl hoche la tête et repart.\n\nSa valise laisse une trace dans la mousse.\n\n+3 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                    { text: 'L\'abandonner à son sort', action: () => {
                        Game.modifyResource('morale', -3);
                        UI.showText('Vous repartez sans aider.\n\nIl vous regarde partir avec sa valise dans la forêt suédoise.\n\nDingo note quelque chose. "Chapitre sombre."\n\n−3 moral', [{ text: 'Continuer', action: callback }]);
                    } },
                ]
            );
        }
    },

    // ══════════════════════════════════════════════════════════════
    //  ECONOMY EVENTS — Substituts trouvables + revenus rares
    // ══════════════════════════════════════════════════════════════

    // EVENT: Bout de bois trouvé (substitute for rope, 50% effectiveness)
    // Déclenche uniquement si pas de corde dans inventaire, wilderness/mountain
    eventFoundStick: {
        execute(callback) {
            // Guard: don't fire if rope already owned or stick already found
            if (Game.hasItem('Corde parachute') || Game.hasItem('Bout de bois')) {
                callback(); return;
            }
            UI.showText(
                `TROUVAILLE EN FORÊT\n\nShikari s'arrête devant un pin tombé.\n"Regardez ça."\n\nIl montre une branche : 2 mètres, droite, sans nœud. Dense. Solide.\n\n"On peut la porter. Au cas où. Pour les traversées."\n\nArgali l'examine.\n"Ce n'est pas une corde. Mais à défaut..."\n\nSi vous n'avez pas de corde, ce bout de bois peut aider lors des traversées — à 50% seulement.`,
                [
                    { text: '🪵 Prendre le bout de bois (substitut corde — 50%)', action: () => {
                        Game.state.inventory.push({ name: 'Bout de bois', condition: 'Bon', desc: 'Substitut rudimentaire pour traversées (50% efficacité)' });
                        Game.addJournalEntry('Bout de bois récupéré. Substitut de fortune pour les traversées. Pas aussi bien qu\'une corde.');
                        UI.addEventLog('🪵 Bout de bois trouvé — substitut corde (50%)', 'travel');
                        UI.showText(
                            `Shikari charge le bout de bois sur son sac.\n\nArgali : "C'est 50% d'une corde."\nShikari : "C'est 50% de plus que rien."\n\n[🪵 Bout de bois ajouté — traversées à 50% de risque]\n\nSi vous aviez acheté la corde à Stockholm (50 SEK), ce serait 0%.`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } },
                    { text: 'Laisser — voyager léger', action: () => {
                        Game.addJournalEntry('Bout de bois laissé. On continue léger. Peut-être une erreur.');
                        UI.showText(
                            `Shikari hausse les épaules et repose la branche.\n\nVous repartez.\n\nSurikat ne dit rien. Son regard dit assez.`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } },
                ]
            );
        }
    },

    // EVENT: Plantes médicinales trouvées (substitute for medkit, 50% effectiveness)
    // Déclenche en wilderness/mountain si pas de trousse en bon état
    eventFoundHerbs: {
        execute(callback) {
            // Guard: don't fire if medkit in good condition or herbs already found
            if (Game.hasItem('Plantes médicinales')) { callback(); return; }
            const hasGoodKit = Game.state.inventory.some(i => i.name.includes('Trousse') && i.condition === 'Bon');
            UI.showText(
                `BOTANIQUE DE TERRAIN\n\nArgali s'agenouille dans les hautes herbes.\nIl cueille soigneusement. Trie. Sniffe.\n\n"Achillée millefeuille. Antiseptique naturel."\n\nSurikat : "Ça marche ?"\nArgali (honnête) : "50%. En Mongolie, on en met partout."\nKana : "50% c'est mieux que 0%."\nArgali : "Oui. Mais 100% c'est mieux que 50%."\n\nCes plantes peuvent soigner les blessures — à moitié.${hasGoodKit ? '\n\nVous avez déjà une trousse. Ces plantes seraient un supplément.' : ''}`,
                [
                    { text: '🌿 Cueillir les plantes (substitut trousse — 50%)', action: () => {
                        Game.state.inventory.push({ name: 'Plantes médicinales', condition: 'Bon', desc: 'Soin naturel partiel (50% d\'efficacité)' });
                        Game.addJournalEntry('Plantes médicinales cueillies par Argali. Substitut partiel pour la trousse médicale.');
                        UI.addEventLog('🌿 Plantes médicinales trouvées — substitut trousse (50%)', 'health');
                        UI.showText(
                            `Argali emballe les plantes soigneusement dans un chiffon.\n\n"Antiseptique. Anti-inflammatoire léger. Si quelqu'un se blesse."\n\n[🌿 Plantes médicinales ajoutées — soins à 50% d'efficacité]\n\nUne vraie trousse médicale (150 SEK à Stockholm) aurait été à 100%.`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } },
                    { text: 'Continuer sans cueillir', action: () => {
                        Game.addJournalEntry('Plantes médicinales ignorées. On espère ne pas en avoir besoin.');
                        callback();
                    } },
                ]
            );
        }
    },

    // EVENT: Portefeuille trouvé dans les rochers (Jour 9, montagne)
    // Rare income event — +35 SEK
    eventFoundWallet: {
        execute(callback) {
            if (Game.state.walletFound) { callback(); return; }
            Game.state.walletFound = true;
            UI.showText(
                `TROUVAILLE DANS LES ROCHERS\n\nMalamut glisse entre deux rochers. Sa main touche quelque chose.\n\nUn portefeuille. Vieux. En cuir. Humide.\n\nDedans : 35 couronnes. Une photo d'une famille. Une carte de membre d'un club de randonnée de 1987.\n\nArgali : "On garde l'argent ?"\nSurikat : "Personne ne réclamera ça ici."\n\nLa photo reste dans les rochers.`,
                [
                    { text: 'Garder les 35 couronnes', action: () => {
                        Game.modifyResource('money', 35);
                        Game.addJournalEntry('Portefeuille trouvé dans les rochers. 35 SEK. La photo d\'une famille de 1987 est restée.');
                        UI.addEventLog('+35 SEK — portefeuille trouvé', 'money');
                        UI.showText(
                            `+35 SEK.\n\nPas grand chose. Mais en montagne, avec peu d'argent, 35 couronnes comptent.\n\nArgent disponible : ${Math.floor(Game.state.money)} SEK`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } },
                    { text: 'Laisser tout sur place', action: () => {
                        Game.modifyResource('morale', 5);
                        Game.addJournalEntry('Le portefeuille laissé sur place. Quelqu\'un d\'autre trouvera peut-être.');
                        UI.showText(
                            `Vous remettez tout à sa place.\n\nKana regarde Malamut.\n"C'était bien."\nMalamut hausse les épaules.\n"C'était la bonne chose."\n\n+5 moral`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } },
                ]
            );
        }
    },

    // EVENT: Vente de poisson à des campeurs (Jour 5, Lac Siljan)
    // Rare income — +20 SEK si bonne pêche
    eventFishSale: {
        execute(callback) {
            if (Game.state.fishSold) { callback(); return; }
            if (!Game.hasItem('Canne à pêche')) { callback(); return; }
            Game.state.fishSold = true;
            UI.showText(
                `CAMPEURS AFFAMÉS\n\nUn couple de campeurs suédois au bord du lac.\nIls regardent vos truites avec des yeux très éloquents.\n\nL'homme : "Sell ? Köpa ?"\n\nArgali traduit : "Ils veulent acheter des truites."\n\nVous en avez de trop. 20 couronnes. Ce n'est pas énorme. Mais c'est de l'argent gagné.`,
                [
                    { text: 'Vendre 3 truites pour 20 SEK', action: () => {
                        Game.modifyResource('money', 20);
                        Game.modifyResource('food', -3);
                        Game.addJournalEntry('3 truites vendues à des campeurs suédois. 20 SEK. Commerce honnête.');
                        UI.addEventLog('+20 SEK — truites vendues', 'money');
                        UI.showText(
                            `L'homme donne une pièce et quelques billets froissés.\n\nSa femme prend les truites avec le soin qu'on réserve aux objets précieux.\n\n"Tack."\n\n+20 SEK · −3 kg nourriture\nArgent disponible : ${Math.floor(Game.state.money)} SEK`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } },
                    { text: 'Garder les truites pour le groupe', action: () => {
                        Game.addJournalEntry('Truites gardées pour le groupe. Le couple est déçu mais comprend.');
                        UI.showText(
                            `Vous refusez poliment.\n\nLa femme hoche la tête. "Scouts." Elle dit ça comme une explication complète.\n\nVous gardez vos truites.`,
                            [{ text: 'Continuer', action: callback }]
                        );
                    } },
                ]
            );
        }
    },

    // Show random scout quip after death
    showQuip(callback) {
        if (Math.random() < 0.4) {
            const quip = this.scoutQuips[Math.floor(Math.random() * this.scoutQuips.length)];
            const scouts = Game.state.party.filter(s => s.alive);
            const speaker = scouts[Math.floor(Math.random() * scouts.length)];
            
            setTimeout(() => {
                UI.showSpeechBubble(speaker.name, quip, 3000);
            }, 1000);
        }
        
        callback();
    }
};
