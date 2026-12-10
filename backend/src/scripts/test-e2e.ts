import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../app';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { runSeed } from './seed';

async function runTests() {
  await connectDatabase({ inMemory: true });
  await runSeed();

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}/api`;

  async function req(path: string, init: RequestInit = {}, token?: string) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string>),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${path}`, { ...init, headers });
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/pdf') || contentType.includes('text/csv')) {
      const buf = Buffer.from(await res.arrayBuffer());
      return { status: res.status, buffer: buf, contentType };
    }
    const json = await res.json();
    return { status: res.status, json };
  }

  try {
    console.log('[E2E] 1. Health & Public Bootstrap...');
    const health = await req('/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.success, true);

    const bootstrap = await req('/settings/bootstrap');
    assert.equal(bootstrap.status, 200);
    assert.ok(bootstrap.json.data.featuredCourses.length > 0);
    assert.ok(bootstrap.json.data.categories.length >= 18);

    console.log('[E2E] 2. Admin & Student Authentication + RBAC...');
    const adminLogin = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@apextech.edu', password: 'Admin@123' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.json.data.accessToken;

    const studentLogin = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'student@apextech.edu', password: 'Student@123' }),
    });
    assert.equal(studentLogin.status, 200);
    const studentToken = studentLogin.json.data.accessToken;

    // Student cannot access admin dashboard
    const forbiddenDash = await req('/dashboard', {}, studentToken);
    assert.equal(forbiddenDash.status, 403);

    console.log('[E2E] 3. Dynamic Course Creation & Public Visibility...');
    const catId = bootstrap.json.data.categories[0]._id;
    const newCourse = await req(
      '/courses',
      {
        method: 'POST',
        body: JSON.stringify({
          name: 'E2E Test Cloud DevOps Course',
          slug: 'e2e-test-cloud-devops',
          category: catId,
          duration: '3 Months',
          fees: 25000,
          discountedFees: 21000,
          shortDescription: 'Docker, Kubernetes, CI/CD pipelines.',
          fullDescription: 'Full practical DevOps curriculum.',
          isActive: true,
        }),
      },
      adminToken
    );
    assert.equal(newCourse.status, 201);
    const publicCourse = await req('/courses/e2e-test-cloud-devops');
    assert.equal(publicCourse.status, 200);
    assert.equal(publicCourse.json.data.discountedFees, 21000);

    console.log('[E2E] 4. Public Enquiry & Admission -> Student Conversion...');
    const enquiry = await req('/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Lead',
        phone: '+91 9876500000',
        email: 'lead@example.com',
        interestedCourse: newCourse.json.data._id,
        message: 'Interested in weekend batch',
      }),
    });
    assert.equal(enquiry.status, 201);

    const admission = await req('/admissions', {
      method: 'POST',
      body: JSON.stringify({
        studentName: 'E2E Applicant',
        email: 'e2e.applicant@example.com',
        phone: '+91 9898989898',
        address: 'MG Road, Bengaluru',
        qualification: 'B.Tech',
        course: newCourse.json.data._id,
        courseMode: 'Hybrid',
      }),
    });
    assert.equal(admission.status, 201);

    const converted = await req(
      `/admissions/${admission.json.data._id}/convert`,
      { method: 'POST', body: JSON.stringify({ discount: 1000 }) },
      adminToken
    );
    assert.equal(converted.status, 200);
    const enrolledStudentId = converted.json.data.student._id;
    assert.ok(converted.json.data.student.enrollmentId.startsWith('CTI-'));

    console.log('[E2E] 5. Fee Balance Calculation & Receipt PDF...');
    const feesList = await req(`/fees?student=${enrolledStudentId}`, {}, adminToken);
    assert.equal(feesList.status, 200);
    const feeRecord = feesList.json.data[0];
    assert.equal(feeRecord.totalPayable, 20000); // 21000 - 1000 discount

    const payment = await req(
      '/payments',
      {
        method: 'POST',
        body: JSON.stringify({ feeId: feeRecord._id, amount: 8000, paymentMode: 'UPI', transactionRef: 'UPI-E2E-1' }),
      },
      adminToken
    );
    assert.equal(payment.status, 201);
    assert.equal(payment.json.data.fee.paidAmount, 8000);
    assert.equal(payment.json.data.fee.remainingBalance, 12000);
    assert.equal(payment.json.data.fee.status, 'Partial');

    const receiptPdf = await req(`/payments/${payment.json.data.payment._id}/receipt`, {}, adminToken);
    assert.equal(receiptPdf.status, 200);
    assert.ok(receiptPdf.contentType?.includes('application/pdf'));
    assert.ok(receiptPdf.buffer && receiptPdf.buffer.length > 500);

    console.log('[E2E] 6. Certificate Generation, PDF & Public Verification...');
    const cert = await req(
      '/certificates',
      {
        method: 'POST',
        body: JSON.stringify({
          studentId: enrolledStudentId,
          courseId: newCourse.json.data._id,
          grade: 'A+',
        }),
      },
      adminToken
    );
    assert.equal(cert.status, 201);
    const certNumber = cert.json.data.certificateNumber;

    const verify = await req(`/certificates/verify/${certNumber}`);
    assert.equal(verify.status, 200);
    assert.equal(verify.json.data.studentName, 'E2E Applicant');

    const certPdf = await req(`/certificates/${cert.json.data._id}/pdf`, {}, adminToken);
    assert.equal(certPdf.status, 200);
    assert.ok(certPdf.contentType?.includes('application/pdf'));

    console.log('[E2E] 7. Attendance & Student Portal & Dashboard Aggregations...');
    const batches = await req('/batches');
    const batchId = batches.json.data[0]._id;
    const attSave = await req(
      '/attendance/mark',
      {
        method: 'POST',
        body: JSON.stringify({
          batchId,
          date: '2026-12-05',
          records: [{ student: enrolledStudentId, status: 'Present' }],
        }),
      },
      adminToken
    );
    assert.equal(attSave.status, 200);

    const portal = await req('/students/portal/me', {}, studentToken);
    assert.equal(portal.status, 200);
    assert.ok(portal.json.data.student);

    const dash = await req('/dashboard', {}, adminToken);
    assert.equal(dash.status, 200);
    assert.ok(dash.json.data.kpis.totalStudents >= 5);
    assert.ok(dash.json.data.kpis.totalRevenue > 0);

    console.log('[E2E] ALL WORKFLOW ASSERTIONS PASSED!');
  } finally {
    server.close();
    await disconnectDatabase();
  }
}

runTests().catch((err) => {
  console.error('[E2E FAILED]', err);
  process.exit(1);
});
