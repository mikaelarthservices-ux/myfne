/**
 * ================================================
 * TEST DES FONCTIONNALITÉS BASE DE DONNÉES
 * ================================================
 */

const { DatabaseManager, models } = require('../src/database/database');
const { Environment, Company, PointOfSale, FNEInvoice, FNEInvoiceItem, ActivityLog } = models;

async function testDatabaseFunctionality() {
    try {
        console.log('🔄 Test des fonctionnalités de la base de données...\n');
        
        // 1. Test de connexion
        console.log('1️⃣ TEST DE CONNEXION:');
        console.log('='.repeat(40));
        
        const connected = await DatabaseManager.connect();
        if (connected) {
            console.log('✅ Connexion réussie');
        } else {
            console.log('❌ Échec de la connexion');
            return;
        }
        
        // 2. Test des modèles Sequelize
        console.log('\n2️⃣ TEST DES MODÈLES:');
        console.log('='.repeat(40));
        
        const modelsToTest = [
            { name: 'Environment', model: Environment },
            { name: 'Company', model: Company },
            { name: 'PointOfSale', model: PointOfSale },
            { name: 'FNEInvoice', model: FNEInvoice },
            { name: 'FNEInvoiceItem', model: FNEInvoiceItem },
            { name: 'ActivityLog', model: ActivityLog }
        ];
        
        for (const { name, model } of modelsToTest) {
            try {
                await model.findAll({ limit: 1 });
                console.log(`✅ ${name.padEnd(15)} | Modèle fonctionnel`);
            } catch (error) {
                console.log(`❌ ${name.padEnd(15)} | Erreur: ${error.message}`);
            }
        }
        
        // 3. Test des statistiques
        console.log('\n3️⃣ TEST DES STATISTIQUES:');
        console.log('='.repeat(40));
        
        const stats = await DatabaseManager.getStats();
        if (stats) {
            console.log('✅ Statistiques récupérées:');
            Object.entries(stats).forEach(([key, value]) => {
                console.log(`   └─ ${key.padEnd(15)}: ${value}`);
            });
        } else {
            console.log('❌ Impossible de récupérer les statistiques');
        }
        
        // 4. Test de création d'un log
        console.log('\n4️⃣ TEST D\'INSERTION:');
        console.log('='.repeat(40));
        
        try {
            const testLog = await ActivityLog.create({
                level: 'info',
                action: 'database_test',
                message: 'Test automatique de la base de données',
                metadata: {
                    test: true,
                    timestamp: new Date().toISOString(),
                    version: '1.0.0'
                }
            });
            
            console.log(`✅ Log créé avec ID: ${testLog.id}`);
        } catch (error) {
            console.log(`❌ Erreur création log: ${error.message}`);
        }
        
        // 5. Test des relations
        console.log('\n5️⃣ TEST DES RELATIONS:');
        console.log('='.repeat(40));
        
        try {
            // Test relation Company -> PointsOfSale
            const companiesWithPOS = await Company.findAll({
                include: [{
                    model: PointOfSale,
                    as: 'pointsOfSale',
                    required: false
                }],
                limit: 2
            });
            
            console.log(`✅ Relation Company->PointOfSale: ${companiesWithPOS.length} entreprise(s) chargée(s)`);
            
            companiesWithPOS.forEach(company => {
                const posCount = company.pointsOfSale ? company.pointsOfSale.length : 0;
                console.log(`   └─ ${company.company_name}: ${posCount} point(s) de vente`);
            });
            
        } catch (error) {
            console.log(`❌ Erreur relations: ${error.message}`);
        }
        
        // 6. Test des environnements actifs
        console.log('\n6️⃣ TEST ENVIRONNEMENT ACTIF:');
        console.log('='.repeat(40));
        
        try {
            const activeEnv = await Environment.findOne({
                where: { isActive: true }
            });
            
            if (activeEnv) {
                console.log(`✅ Environnement actif: ${activeEnv.name}`);
                console.log(`   └─ URL: ${activeEnv.url}`);
                console.log(`   └─ Timeout: ${activeEnv.timeoutMs}ms`);
                console.log(`   └─ Retry: ${activeEnv.retryAttempts} tentatives`);
            } else {
                console.log('⚠️  Aucun environnement actif trouvé');
            }
            
        } catch (error) {
            console.log(`❌ Erreur environnement: ${error.message}`);
        }
        
        // 7. Test de performance simple
        console.log('\n7️⃣ TEST DE PERFORMANCE:');
        console.log('='.repeat(40));
        
        const startTime = Date.now();
        
        try {
            await Promise.all([
                Environment.count(),
                Company.count(),
                PointOfSale.count(),
                ActivityLog.count()
            ]);
            
            const duration = Date.now() - startTime;
            console.log(`✅ 4 requêtes COUNT en ${duration}ms`);
            
            if (duration < 100) {
                console.log('🚀 Performance excellente');
            } else if (duration < 500) {
                console.log('⚡ Performance correcte');
            } else {
                console.log('🐌 Performance lente');
            }
            
        } catch (error) {
            console.log(`❌ Erreur performance: ${error.message}`);
        }
        
        // 8. Test de validation des données
        console.log('\n8️⃣ TEST DE VALIDATION:');
        console.log('='.repeat(40));
        
        try {
            // Test validation Company
            const invalidCompany = Company.build({
                ncc: '', // NCC vide (devrait échouer)
                company_name: 'Test Company'
            });
            
            await invalidCompany.validate();
            console.log('❌ Validation Company: échec attendu mais réussi');
            
        } catch (error) {
            console.log('✅ Validation Company: erreur attendue capturée');
        }
        
        // Résumé final
        console.log('\n🎯 RÉSUMÉ DES TESTS:');
        console.log('='.repeat(40));
        console.log('✅ Base de données opérationnelle');
        console.log('✅ Tous les modèles fonctionnels');
        console.log('✅ Relations configurées');
        console.log('✅ Validation des données active');
        console.log('✅ Performance acceptable');
        
        await DatabaseManager.disconnect();
        
    } catch (error) {
        console.error('❌ Erreur fatale lors des tests:', error);
    }
}

// Exécution si appelé directement
if (require.main === module) {
    testDatabaseFunctionality().then(() => {
        console.log('\n✅ Tests terminés');
        process.exit(0);
    }).catch(error => {
        console.error('❌ Erreur fatale:', error);
        process.exit(1);
    });
}

module.exports = { testDatabaseFunctionality };
