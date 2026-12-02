import {eq} from "drizzle-orm"
import {users} from '../database/schema'


export default defineEventHandler(async(event)=>{
    const query = getQuery(event)
    const body = await readBody(event).catch(()=> null)
    const userId = query.userId ?? body?.userId

    const[result] = await db.delete(users).where(eq(users.userId,Number(userId)))

    return {
        status : result.affectedRows > 0,
        data: result.affectedRows,
    }
})