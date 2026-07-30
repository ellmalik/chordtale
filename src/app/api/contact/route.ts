import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY || '')

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, subject, message } = body

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Nama, email, dan pesan wajib diisi' }, { status: 400 })
    }

    const subjectMap: Record<string, string> = {
      general: 'Pertanyaan Umum',
      bug: 'Laporan Bug',
      feature: 'Permintaan Fitur',
      partnership: 'Kerja Sama',
      other: 'Lainnya',
    }

    const { data, error } = await resend.emails.send({
      from: 'Chordtale <notifikasi@chordtale.my.id>',
      replyTo: email,
      to: 'isupriatna17@gmail.com',
      subject: `[Kontak Chordtale] ${subjectMap[subject] || 'Pesan Baru'} - ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #186F65; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 20px;">Pesan Baru dari Form Kontak</h1>
          </div>
          <div style="padding: 20px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; font-weight: bold; color: #555; width: 80px;">Nama</td><td style="padding: 8px 0;">${name}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Email</td><td style="padding: 8px 0;">${email}</td></tr>
              <tr><td style="padding: 8px 0; font-weight: bold; color: #555;">Subjek</td><td style="padding: 8px 0;">${subjectMap[subject] || subject}</td></tr>
            </table>
            <div style="margin-top: 16px; padding: 16px; background: #f9f9f9; border-radius: 8px;">
              <p style="margin: 0; white-space: pre-wrap; line-height: 1.6;">${message}</p>
            </div>
          </div>
          <p style="color: #999; font-size: 12px; text-align: center; margin-top: 16px;">
            Email ini dikirim dari form kontak <strong>Chordtale</strong>
          </p>
        </div>
      `,
    })

    if (error) {
      console.error('Resend error:', error)
      return NextResponse.json({ error: 'Gagal mengirim pesan' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Pesan berhasil dikirim!' })
  } catch (error: any) {
    console.error('Contact error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan. Silakan coba lagi.' }, { status: 500 })
  }
}
