import Swal from "sweetalert2";

const BRAND = "#712a82";

export function showSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonText: "OK",
    confirmButtonColor: BRAND,
    timer: 3500,
    timerProgressBar: true,
  });
}

export function showError(title: string, text?: string) {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonText: "OK",
    confirmButtonColor: BRAND,
  });
}