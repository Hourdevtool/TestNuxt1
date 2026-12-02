import {users} from "../database/schema"


export default defineEventHandler(async (event)=>{
    const body = await readBody(event)
    const [result] = await db.insert(users).values(body)
    return {
        status: result.affectedRows > 0,
        data: result.insertId,
    }
})