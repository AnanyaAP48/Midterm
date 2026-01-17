import { Hono } from 'hono';
import { roles } from '../role/role.js';
import { roles_users } from '../role/role_user.js';
const userRoute = new Hono();
const users = [
    { id: 1, name: 'superadmin' }
];
let nextUserId = 2;
// GET all users with their roles
userRoute.get('/', (c) => {
    const userList = users.map(u => {
        const userRoles = roles_users
            .filter(ru => ru.user_id === u.id)
            .map(ru => roles.find(r => r.id === ru.role_id)?.name);
        return { ...u, roles: userRoles };
    });
    return c.json({ message: 'User list', data: userList });
});
// GET user by id with roles
userRoute.get('/:id', (c) => {
    const id = Number(c.req.param('id'));
    const user = users.find(u => u.id === id);
    if (!user)
        return c.json({ error: 'User not found' }, 404);
    const userRoles = roles_users
        .filter(ru => ru.user_id === id)
        .map(ru => roles.find(r => r.id === ru.role_id)?.name);
    return c.json({ message: `User detail for ${id}`, data: { ...user, roles: userRoles } });
});
// POST create user and assign administrator role
userRoute.post('/', async (c) => {
    try {
        const body = await c.req.json();
        if (!body.name)
            return c.json({ error: 'Name required' }, 400);
        // Create new user
        const newUser = { id: nextUserId++, name: body.name };
        users.push(newUser);
        // Assign administrator role (id=2)
        roles_users.push({ role_id: 2, user_id: newUser.id });
        return c.json({
            message: 'User created',
            data: { ...newUser, roles: ['administrator'] }
        }, 201);
    }
    catch (error) {
        return c.json({ error: 'Invalid JSON' }, 400);
    }
});
export default userRoute;
