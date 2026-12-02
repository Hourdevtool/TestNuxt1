import {drizzle} from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as schema from '../database/schema'

const poolConnection = mysql.createPool({
    uri:useRuntimeConfig().private.databaseUrl,
    connectionLimit:10,
})


export const db = drizzle(poolConnection,{schema,mode:'default'})