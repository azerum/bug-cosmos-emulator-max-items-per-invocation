//@ts-check
import { CosmosClient } from "@azure/cosmos"
import { app } from "@azure/functions"
import { randomUUID } from "crypto"

if (process.env.COSMOS === undefined) {
    throw new Error('COSMOS is supposed to be defined in local.settings.json (committed in this repo)')
}

const cosmos = new CosmosClient(process.env.COSMOS)

await cosmos.databases.createIfNotExists({
    id: 'main'
})

await cosmos.database('main').containers.createIfNotExists({
    id: 'main',
    partitionKey: '/partitionKey'
})

await cosmos.database('main').containers.createIfNotExists({
    id: 'leases-main',
    partitionKey: '/id'
})

const mainContainer = cosmos.database('main').container('main')

app.cosmosDB('ChangeFeed', {
    connection: 'COSMOS',
    databaseName: 'main',
    containerName: 'main',
    leaseContainerName: 'leases-main',

    startFromBeginning: true,
    
    retry: {
        strategy: 'fixedDelay',
        delayInterval: 1000,
        maxRetryCount: -1
    },

    // Critical!
    maxItemsPerInvocation: 1,

    handler(documents) {
        //@ts-expect-error
        const minimalDocuments = documents.map(d => ({ partitionKey: d.partitionKey, id: d.id }))
        console.log(JSON.stringify(minimalDocuments))
    }
})

app.http('Http', {
    route: 'http',

    async handler() {
        const id1 = randomUUID()

        await mainContainer.items.batch([
            {
                operationType: 'Create',
                partitionKey: id1,

                resourceBody: {
                    partitionKey: id1,
                    id: 'A'
                }
            },

            {
                operationType: 'Create',
                partitionKey: id1,

                resourceBody: {
                    partitionKey: id1,
                    id: 'B'
                }
            }
        ], id1)

        const id2 = randomUUID()

        await mainContainer.items.batch([
            {
                operationType: 'Create',
                partitionKey: id2,

                resourceBody: {
                    partitionKey: id2,
                    id: 'C',
                }
            },

            {
                operationType: 'Create',
                partitionKey: id2,

                resourceBody: {
                    partitionKey: id2,
                    id: 'D'
                }
            }
        ], id2)

        return { status: 200 }
    }
})
