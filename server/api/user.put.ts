import {eq} from 'drizzle-orm'
import {users} from '../database/schema'
import { P } from 'vue-router/dist/index-u4XkZVDG.js'

export default defineCachedEventHandler(async (event)=>{
    const body = await readBody(event)

    const {userId, createAt , ...UpadateData} = body

    const [result] = await db.update(users).set(UpadateData).where(eq(users.userId,Number(userId)))


    return{
        status: result.affectedRows > 0,
        data : result.affectedRows,
    }
})