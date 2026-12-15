export function arrobaEmail(valor) {
  return String(valor ?? "").trim().includes("@");
}

export function dominioEmail(valor) {
  const emailNormalizado = String(valor ?? "").trim().toLowerCase();
  return (
    emailNormalizado.endsWith("@duoc.cl") ||
    emailNormalizado.endsWith("@profesor.duoc.cl") ||
    emailNormalizado.endsWith("@gmail.com")
  );
}

export default { arrobaEmail, dominioEmail };