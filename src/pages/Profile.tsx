import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";

import { User as UserIcon, LogOut } from "lucide-react";

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    bio: "",
  });

  // ================================
  // CARGAR DATOS DEL BACKEND
  // ================================
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // 1) Obtener datos del usuario
        const resUser = await api.get("/accounts/me/");
        const userData = resUser.data;

        let tutorBio = "";

        // 2) Si es tutor, obtener bio
        if (userData.role === "tutor") {
          const resTutor = await api.get("/tutors/me/");
          tutorBio = resTutor.data.bio || "";
        }

        setFormData({
          fullName: userData.full_name,
          phone: userData.phone || "",
          bio: tutorBio,
        });

        // 3) Actualizar AuthContext
        updateUser({
          full_name: userData.full_name,
          phone: userData.phone,
          bio: tutorBio,
        });

        setLoading(false);
      } catch (err) {
        console.error("Error cargando datos:", err);
        setLoading(false);
      }
    };

    loadData();
  }, []); // ← SOLO SE EJECUTA UNA VEZ, SE EVITA BUCLE INFINITO

  if (!user) return null;
  if (loading) return <p className="text-center py-6">Cargando...</p>;

  // ================================
  // EDITAR FORMULARIO
  // ================================
  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // ================================
  // GUARDAR CAMBIOS
  // ================================
  const handleSave = async () => {
    try {
      // 1) Guardar datos del usuario
      await api.patch("/accounts/me/", {
        full_name: formData.fullName,
        phone: formData.phone,
      });

      // 2) Si es tutor, guardar bio
      if (user.role === "tutor") {
        await api.patch("/tutors/me/", {
          bio: formData.bio,
        });
      }

      // 3) Actualizar globalmente
      updateUser({
        full_name: formData.fullName,
        phone: formData.phone,
        bio: formData.bio,
      });

      toast({
        title: "Perfil actualizado",
        description: "Tus cambios han sido guardados.",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "No se pudieron guardar los cambios.",
        variant: "destructive",
      });
    }
  };

  // ================================
  // LOGOUT
  // ================================
  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">Mi Perfil</h1>

      <div className="space-y-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="w-5 h-5" />
              Información Personal
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <img
                src={
                  user.photo ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
                }
                alt={formData.fullName}
                className="w-32 h-32 rounded-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">Nombre completo</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Correo electrónico</Label>
              <Input value={user.email} disabled className="bg-muted" />
            </div>

            <div className="space-y-2">
              <Label>Teléfono</Label>
              <Input
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Rol</Label>
              <Input
                value={
                  user.role === "admin"
                    ? "Administrador"
                    : user.role === "tutor"
                    ? "Tutor"
                    : "Estudiante"
                }
                disabled
                className="bg-muted"
              />
            </div>

            {user.role === "tutor" && (
              <div className="space-y-2">
                <Label>Biografía</Label>
                <Textarea
                  value={formData.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  rows={4}
                />
              </div>
            )}

            <div className="flex gap-3">
              <Button onClick={handleSave} className="flex-1">
                Guardar cambios
              </Button>
              <Button variant="outline" onClick={() => navigate(-1)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card border-destructive/20">
          <CardHeader>
            <CardTitle className="text-destructive">Cerrar sesión</CardTitle>
          </CardHeader>

          <CardContent>
            <p className="text-muted-foreground mb-4">
              Al cerrar sesión, deberás ingresar tus credenciales nuevamente.
            </p>

            <Button variant="destructive" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
