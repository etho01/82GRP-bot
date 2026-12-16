import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    classifyVehicleCategory,
    classifyVelocity,
    slugify,
    buildCout,
    buildStructureCout,
    classifyStructureCategory,
    classifyTypeArme,
    StructureCategory,
    classifyMunition,
    buildAll,
    imageUrl,
    CategorieElement,
    loadFoxholeData,
    resetFoxholeDataCacheForTests,
    VehicleCategory,
    Velocite,
    Materiau,
    TypeArme,
} from './foxholeApi';

describe('classifyVehicleCategory', () => {
    it('classe les chars, tankettes et mechs dans TANK', () => {
        assert.equal(classifyVehicleCategory('Assault Tank'), VehicleCategory.TANK);
        assert.equal(classifyVehicleCategory('Tankette'), VehicleCategory.TANK);
        assert.equal(classifyVehicleCategory('Mech'), VehicleCategory.TANK);
        assert.equal(classifyVehicleCategory('Destroyer Tank'), VehicleCategory.TANK);
    });

    it('classe les avions et gunships dans PLANE', () => {
        assert.equal(classifyVehicleCategory('Fighter Aircraft'), VehicleCategory.PLANE);
        assert.equal(classifyVehicleCategory('Amphibious Scout Aircraft'), VehicleCategory.PLANE);
        assert.equal(classifyVehicleCategory('Gunship'), VehicleCategory.PLANE);
    });

    it('classe les bateaux/navires/sous-marins dans SHIP', () => {
        assert.equal(classifyVehicleCategory('Light Boat'), VehicleCategory.SHIP);
        assert.equal(classifyVehicleCategory('Battleship'), VehicleCategory.SHIP);
        assert.equal(classifyVehicleCategory('Submarine'), VehicleCategory.SHIP);
        assert.equal(classifyVehicleCategory('Light Frigate'), VehicleCategory.SHIP);
        assert.equal(classifyVehicleCategory('Destroyer'), VehicleCategory.SHIP);
        assert.equal(classifyVehicleCategory('Landing Ship'), VehicleCategory.SHIP);
    });

    it('classe le reste (camions, voitures blindées, artillerie...) dans VEHICLE', () => {
        assert.equal(classifyVehicleCategory('Truck'), VehicleCategory.VEHICLE);
        assert.equal(classifyVehicleCategory('Armoured Car'), VehicleCategory.VEHICLE);
        assert.equal(classifyVehicleCategory('Field Mortar'), VehicleCategory.VEHICLE);
        // Les véhicules amphibies de débarquement restent des véhicules, pas des navires.
        assert.equal(classifyVehicleCategory('Landing APC'), VehicleCategory.VEHICLE);
        assert.equal(classifyVehicleCategory('Combat Car'), VehicleCategory.VEHICLE);
    });
});

describe('classifyVelocity', () => {
    it('retourne "Normale" quand il n\'y a aucune donnée d\'armement', () => {
        assert.equal(classifyVelocity(undefined), Velocite.NORMALE);
    });

    it('retourne "Basse vélocité" pour les tirs en cloche (portée min-max)', () => {
        assert.equal(classifyVelocity({ RangeMax: '100-225', VelocityMod: '', DeploymentNeeded: '' }), Velocite.BASSE);
    });

    it('retourne "Basse vélocité" quand un déploiement est nécessaire', () => {
        assert.equal(classifyVelocity({ RangeMax: '45', VelocityMod: '', DeploymentNeeded: '1' }), Velocite.BASSE);
    });

    it('retourne "Haute vélocité" pour les variantes HV officielles', () => {
        assert.equal(classifyVelocity({ RangeMax: '45', VelocityMod: '35', DeploymentNeeded: '' }), Velocite.HAUTE);
    });

    it('retourne "Normale" pour un tir direct standard', () => {
        assert.equal(classifyVelocity({ RangeMax: '45', VelocityMod: '', DeploymentNeeded: '' }), Velocite.NORMALE);
    });
});

describe('slugify', () => {
    it('retire les accents, apostrophes et guillemets typographiques', () => {
        assert.equal(slugify('O\'Brien V.101 Freeman'), 'o_brien_v_101_freeman');
        assert.equal(slugify('85K-a “Spatha”'), '85k_a_spatha');
    });

    it('ne laisse pas de tiret bas en début ou fin de chaîne', () => {
        assert.equal(slugify('R-12 - “Salus” Ambulance'), 'r_12_salus_ambulance');
    });
});

describe('buildCout', () => {
    it('extrait les matériaux et quantités depuis une ligne de la table Production', () => {
        const row = {
            Output: '40-45 “Smelter”',
            InputItem1: 'Processed Construction Materials',
            InputItem1Amount: '5',
            InputItem2: 'Assembly Materials IV',
            InputItem2Amount: '5',
        };
        assert.deepEqual(buildCout(row), [
            { materiau: Materiau.MATERIAUX_CONSTRUCTION_TRAITES, quantite: 5 },
            { materiau: Materiau.MATERIAUX_ASSEMBLAGE_4, quantite: 5 },
        ]);
    });

    it('ignore les emplacements vides', () => {
        const row = { Output: 'Devitt Mk. III', InputItem1: 'Refined Materials', InputItem1Amount: '120' };
        assert.deepEqual(buildCout(row), [{ materiau: Materiau.MATERIAUX_RAFFINES, quantite: 120 }]);
    });

    it('ignore un matériau inconnu du wiki et renvoie un tableau vide si rien de reconnu', () => {
        const row = { Output: 'X', InputItem1: 'Matériau Futur Inconnu', InputItem1Amount: '10' };
        assert.deepEqual(buildCout(row), []);
    });
});

describe('classifyStructureCategory', () => {
    it('classe les défenses (y compris charges déployées) dans DEFENSE', () => {
        assert.equal(classifyStructureCategory('Automated Defense'), StructureCategory.DEFENSE);
        assert.equal(classifyStructureCategory('Player Manned Defense'), StructureCategory.DEFENSE);
        assert.equal(classifyStructureCategory('Passive Defense'), StructureCategory.DEFENSE);
        assert.equal(classifyStructureCategory('Deployed Charge'), StructureCategory.DEFENSE);
    });

    it('classe les bases dans BASE', () => {
        assert.equal(classifyStructureCategory('Forward Base'), StructureCategory.BASE);
        assert.equal(classifyStructureCategory('Home Base'), StructureCategory.BASE);
        assert.equal(classifyStructureCategory('Medical Base'), StructureCategory.BASE);
    });

    it('classe les usines et collecteurs dans PRODUCTION', () => {
        assert.equal(classifyStructureCategory('Production'), StructureCategory.PRODUCTION);
        assert.equal(classifyStructureCategory('Resource Harvester'), StructureCategory.PRODUCTION);
    });

    it('classe le reste (stockage, ponts, utilitaires...) dans LOGISTIQUE', () => {
        assert.equal(classifyStructureCategory('Storage'), StructureCategory.LOGISTIQUE);
        assert.equal(classifyStructureCategory('Bridge'), StructureCategory.LOGISTIQUE);
        assert.equal(classifyStructureCategory('Utility'), StructureCategory.LOGISTIQUE);
    });
});

describe('buildStructureCout', () => {
    it('extrait le matériau et la quantité de construction', () => {
        assert.deepEqual(
            buildStructureCout({ 'build material': 'Concrete Materials', 'build amount': '15' }),
            [{ materiau: Materiau.MATERIAUX_BETON, quantite: 15 }],
        );
    });

    it('renvoie un tableau vide sans matériau (ex: tranchée creusée à la pelle)', () => {
        assert.deepEqual(buildStructureCout({ 'build material': '', 'build amount': '75' }), []);
    });
});

describe('classifyTypeArme', () => {
    it('traduit les types d\'armes légères et lourdes connus', () => {
        assert.equal(classifyTypeArme('Rifle'), TypeArme.FUSIL);
        assert.equal(classifyTypeArme('Assault Rifle'), TypeArme.FUSIL_ASSAUT);
        assert.equal(classifyTypeArme('Submachine Gun'), TypeArme.PISTOLET_MITRAILLEUR);
        assert.equal(classifyTypeArme('Mortar'), TypeArme.MORTIER);
    });

    it('traduit aussi les variantes montées sur trépied', () => {
        assert.equal(classifyTypeArme('Mounted Machinegun'), TypeArme.MITRAILLEUSE_MONTEE);
        assert.equal(classifyTypeArme('Mounted Anti-Tank RPG'), TypeArme.LANCE_ROQUETTES_ANTI_CHAR_MONTE);
        assert.equal(classifyTypeArme('Mounted Infantry Support Gun'), TypeArme.CANON_APPUI_MONTE);
    });

    it('renvoie INCONNU pour un type du wiki pas encore mappé', () => {
        assert.equal(classifyTypeArme('Type Futur Inconnu'), TypeArme.INCONNU);
    });
});

describe('classifyMunition', () => {
    it('les munitions tirées par une arme ne sont pas utilisables seules', () => {
        assert.deepEqual(classifyMunition({ name: '7.62mm', type: 'Magazine', damage: '45' }), { utilisableSeul: false });
        assert.deepEqual(classifyMunition({ name: '150mm', type: 'Artillery Ammo', damage: '900' }), { utilisableSeul: false });
        assert.deepEqual(classifyMunition({ name: 'RPG', type: 'Propelled Explosive', damage: '524' }), { utilisableSeul: false });
    });

    it('les grenades (y compris sans dégâts, ex: fumigène) sont utilisables seules', () => {
        assert.deepEqual(classifyMunition({ name: 'Bomastone Grenade', type: 'Grenade', ItemProfileType: 'Throwable', damage: '125' }), { utilisableSeul: true });
        assert.deepEqual(classifyMunition({ name: 'Smoke Grenade', type: 'Smoke Grenade', ItemProfileType: 'Throwable', damage: '' }), { utilisableSeul: true });
    });

    it('les charges, mines et lance-roquettes jetables sont utilisables seuls', () => {
        assert.deepEqual(classifyMunition({ name: 'Alligator Charge', type: 'Explosive Charge', damage: '550', 'damage type': 'Demolition', ammo: '' }), { utilisableSeul: true });
        assert.deepEqual(classifyMunition({ name: 'Ignifist 30', type: 'Anti-Tank RPG', damage: '359', 'damage type': 'Armour Piercing', ammo: '' }), { utilisableSeul: true });
    });

    it('ignore les armes qui tirent une munition, les armes de mêlée et le reste', () => {
        assert.equal(classifyMunition({ name: 'Argenti r.II Rifle', type: 'Rifle', damage: '', ammo: '7.92mm' }), null);
        assert.equal(classifyMunition({ name: 'Eleos Infantry Dagger', type: 'Melee Weapon', damage: '80', 'damage type': 'Melee' }), null);
        assert.equal(classifyMunition({ name: 'Basic Materials', type: 'Material', damage: '' }), null);
    });
});

describe('imageUrl', () => {
    it('construit l\'URL directe du fichier sur le wiki (espaces -> _)', () => {
        assert.equal(imageUrl('RevolverAmmoItemIcon.png'), 'https://foxhole.wiki.gg/images/RevolverAmmoItemIcon.png');
        assert.equal(imageUrl('Light Artillery Ammo.png'), 'https://foxhole.wiki.gg/images/Light_Artillery_Ammo.png');
    });

    it('renvoie null sans fichier', () => {
        assert.equal(imageUrl(''), null);
        assert.equal(imageUrl(undefined), null);
    });
});

describe('buildAll', () => {
    const localization = [
        { en: 'Bomastone Grenade', fr: 'Grenade Bomastone' },
        { en: 'Bunker Base', fr: 'Base Bunker' },
        { en: 'Garrisoned House', fr: 'Maison Fortifiée' },
        { en: 'The P-A-C "Bastard" Burst Launcher', fr: 'Lance-rafale P-A-C "Bastard"' },
    ];

    it('traduit les noms connus et garde le nom anglais sinon', () => {
        const all = buildAll(localization, [
            [CategorieElement.OBJET, [{ name: 'Bomastone Grenade', image: 'GrenadeItemIcon.png', imageOverride: '' }, { name: 'Radio' }]],
        ]);
        assert.deepEqual(all, [
            { en: 'Bomastone Grenade', fr: 'Grenade Bomastone', categorie: CategorieElement.OBJET, image: 'https://foxhole.wiki.gg/images/GrenadeItemIcon.png' },
            { en: 'Radio', fr: 'Radio', categorie: CategorieElement.OBJET, image: null },
        ]);
    });

    it('ignore la différence de guillemets typographiques', () => {
        const all = buildAll(localization, [[CategorieElement.OBJET, [{ name: 'The P-A-C “Bastard” Burst Launcher' }]]]);
        assert.equal(all[0].fr, 'Lance-rafale P-A-C "Bastard"');
    });

    it('traduit le nom de base quand le wiki ajoute une précision (niveau, taille)', () => {
        const all = buildAll(localization, [[CategorieElement.BATIMENT, [
            { name: 'Bunker Base (Tier 2)' },
            { name: 'Garrisoned House - Large (Tier 1)' },
        ]]]);
        assert.deepEqual(all.map(x => x.fr), ['Base Bunker (Niveau 2)', 'Maison Fortifiée - Grand (Niveau 1)']);
    });

    it('ignore les éléments retirés du jeu et les doublons', () => {
        const all = buildAll(localization, [
            [CategorieElement.VEHICULE, [{ name: 'Radio' }]],
            [CategorieElement.OBJET, [{ name: 'Radio' }, { name: 'Old Thing', status: 'Unavailable' }]],
        ]);
        assert.deepEqual(all, [{ en: 'Radio', fr: 'Radio', categorie: CategorieElement.VEHICULE, image: null }]);
    });
});

describe('loadFoxholeData (repli sur cache local)', () => {
    it('retombe sur le cache disque si l\'API est injoignable', async () => {
        resetFoxholeDataCacheForTests();
        const originalFetch = global.fetch;
        global.fetch = (async () => {
            throw new Error('Simulated network failure');
        }) as typeof fetch;

        try {
            const data = await loadFoxholeData();
            assert.ok(Array.isArray(data.WARDEN_TANK));
            assert.ok(Object.keys(data.RESISTANCE_TABLE).length > 0);
        } finally {
            global.fetch = originalFetch;
        }
    });

    it('ne recharge les données qu\'une seule fois (singleton)', async () => {
        resetFoxholeDataCacheForTests();
        let fetchCalls = 0;
        const originalFetch = global.fetch;
        global.fetch = (async () => {
            fetchCalls++;
            throw new Error('Simulated network failure');
        }) as typeof fetch;

        try {
            const [first, second] = await Promise.all([loadFoxholeData(), loadFoxholeData()]);
            assert.strictEqual(first, second);
            const third = await loadFoxholeData();
            assert.strictEqual(first, third);
            // Chaque appel au wiki fait plusieurs requêtes (vehicles, armament2...) : on vérifie
            // juste qu'un seul chargement global a eu lieu, pas un par appel à loadFoxholeData().
            assert.ok(fetchCalls > 0, 'le premier chargement doit avoir appelé fetch');
            const callsAfterFirstLoad = fetchCalls;
            await loadFoxholeData();
            assert.equal(fetchCalls, callsAfterFirstLoad, 'aucun nouvel appel réseau après le premier chargement');
        } finally {
            global.fetch = originalFetch;
        }
    });
});
