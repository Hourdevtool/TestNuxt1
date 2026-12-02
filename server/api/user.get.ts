import { users } from '../database/schema';


export default defineEventHandler( async()=>{
    const allUsers = await db.select().from(users)
    return allUsers
})
