import { Hono } from 'hono';
import { db, stmts } from '../database.js';
const doctorApp = new Hono();
// Insert initial data if table is empty
const count = db.prepare('SELECT COUNT(*) as count FROM doctors').get();
if (count.count === 0) {
    stmts.insertDoctor.run('ดร.สมชาย ศิริชัย', 'อายุรศาสตร์', '081-234-5678', 'somchai@hospital.com', '2020-01-15');
    stmts.insertDoctor.run('ดร.ศิริลักษณ์ สมบูรณ์', 'ศัลยศาสตร์', '081-345-6789', 'sirilak@hospital.com', '2019-06-01');
}
// GET /api/doctors - ดึงข้อมูลแพทย์ทั้งหมด
doctorApp.get('/', (c) => {
    const doctors = stmts.getAllDoctors.all();
    return c.json({
        message: 'Doctor list',
        data: doctors
    });
});
// GET /api/doctors/:id - ดึงข้อมูลแพทย์ตามไอดี
doctorApp.get('/:id', (c) => {
    const id = Number(c.req.param('id'));
    const doctor = stmts.getDoctorById.get(id);
    if (!doctor) {
        return c.json({
            status: 'error',
            message: 'ไม่พบข้อมูลแพทย์'
        }, 404);
    }
    return c.json({
        message: `Doctor detail for ID ${id}`,
        data: doctor
    });
});
// POST /api/doctors - สร้างแพทย์ใหม่
doctorApp.post('/', async (c) => {
    try {
        const body = await c.req.json();
        const errors = [];
        // Validation
        if (!body.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
            errors.push('ชื่อแพทย์จำเป็นต้องกรอก');
        }
        if (!body.specialty || typeof body.specialty !== 'string' || body.specialty.trim().length === 0) {
            errors.push('ความเชี่ยวชาญจำเป็นต้องกรอก');
        }
        if (!body.phone || typeof body.phone !== 'string' || body.phone.trim().length === 0) {
            errors.push('เบอร์โทรศัพท์จำเป็นต้องกรอก');
        }
        if (!body.email || typeof body.email !== 'string' || !isValidEmail(body.email)) {
            errors.push('อีเมลไม่ถูกต้อง');
        }
        if (!body.hireDate || typeof body.hireDate !== 'string') {
            errors.push('วันที่เข้าทำงานจำเป็นต้องกรอก');
        }
        if (errors.length > 0) {
            return c.json({
                status: 'error',
                message: 'ข้อมูลไม่ถูกต้อง',
                errors: errors
            }, 400);
        }
        try {
            const info = stmts.insertDoctor.run(body.name.trim(), body.specialty.trim(), body.phone.trim(), body.email.trim(), body.hireDate);
            const newDoctor = stmts.getDoctorById.get(info.lastInsertRowid);
            return c.json({
                status: 'success',
                message: 'สร้างข้อมูลแพทย์ใหม่สำเร็จ',
                data: newDoctor
            }, 201);
        }
        catch (dbError) {
            if (dbError.message.includes('UNIQUE constraint failed')) {
                return c.json({
                    status: 'error',
                    message: 'อีเมลนี้มีในระบบแล้ว',
                    errors: ['email']
                }, 400);
            }
            throw dbError;
        }
    }
    catch (error) {
        return c.json({
            status: 'error',
            message: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง'
        }, 400);
    }
});
// PUT /api/doctors/:id - อัปเดตข้อมูลแพทย์
doctorApp.put('/:id', async (c) => {
    try {
        const id = Number(c.req.param('id'));
        const doctor = stmts.getDoctorById.get(id);
        if (!doctor) {
            return c.json({
                status: 'error',
                message: 'ไม่พบข้อมูลแพทย์'
            }, 404);
        }
        const body = await c.req.json();
        const errors = [];
        // Validation for updates
        if (body.name !== undefined) {
            if (typeof body.name !== 'string' || body.name.trim().length === 0) {
                errors.push('ชื่อแพทย์ต้องเป็นข้อความที่ไม่ว่าง');
            }
        }
        if (body.specialty !== undefined) {
            if (typeof body.specialty !== 'string' || body.specialty.trim().length === 0) {
                errors.push('ความเชี่ยวชาญต้องเป็นข้อความที่ไม่ว่าง');
            }
        }
        if (body.phone !== undefined) {
            if (typeof body.phone !== 'string' || body.phone.trim().length === 0) {
                errors.push('เบอร์โทรศัพท์ต้องเป็นข้อความที่ไม่ว่าง');
            }
        }
        if (body.email !== undefined) {
            if (typeof body.email !== 'string' || !isValidEmail(body.email)) {
                errors.push('อีเมลไม่ถูกต้อง');
            }
        }
        if (body.hireDate !== undefined) {
            if (typeof body.hireDate !== 'string') {
                errors.push('วันที่เข้าทำงานไม่ถูกต้อง');
            }
        }
        if (errors.length > 0) {
            return c.json({
                status: 'error',
                message: 'ข้อมูลไม่ถูกต้อง',
                errors: errors
            }, 400);
        }
        try {
            stmts.updateDoctor.run(body.name !== undefined ? body.name.trim() : doctor.name, body.specialty !== undefined ? body.specialty.trim() : doctor.specialty, body.phone !== undefined ? body.phone.trim() : doctor.phone, body.email !== undefined ? body.email.trim() : doctor.email, body.hireDate !== undefined ? body.hireDate : doctor.hireDate, id);
            const updatedDoctor = stmts.getDoctorById.get(id);
            return c.json({
                status: 'success',
                message: 'อัปเดตข้อมูลแพทย์สำเร็จ',
                data: updatedDoctor
            }, 200);
        }
        catch (dbError) {
            if (dbError.message.includes('UNIQUE constraint failed')) {
                return c.json({
                    status: 'error',
                    message: 'อีเมลนี้มีในระบบแล้ว',
                    errors: ['email']
                }, 400);
            }
            throw dbError;
        }
    }
    catch (error) {
        return c.json({
            status: 'error',
            message: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง'
        }, 400);
    }
});
// DELETE /api/doctors/:id - ลบข้อมูลแพทย์
doctorApp.delete('/:id', (c) => {
    const id = Number(c.req.param('id'));
    const doctor = stmts.getDoctorById.get(id);
    if (!doctor) {
        return c.json({
            status: 'error',
            message: 'ไม่พบข้อมูลแพทย์'
        }, 404);
    }
    stmts.deleteDoctor.run(id);
    return c.json({
        status: 'success',
        message: 'ลบข้อมูลแพทย์สำเร็จ',
        data: doctor
    }, 200);
});
// Helper function to validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
export { doctorApp };
