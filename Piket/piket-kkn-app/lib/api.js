export const fail = (error, status) => Response.json({ ok: false, error }, { status });

export async function handle(action) {
  try {
    return await action();
  } catch (err) {
    console.error(err);
    return fail('Server sedang bermasalah. Coba lagi.', 500);
  }
}
