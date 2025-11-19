import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  BookOpen,
  CheckCircle,
  XCircle,
  Trash2,
  TrendingUp,
} from "lucide-react";
import MapView from "@/components/MapView";
import { useToast } from "@/hooks/use-toast";

const AdminDashboard = () => {
  const [tutors, setTutors] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadTutors();
  }, []);

  const loadTutors = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/tutors/admin/", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
      });

      setTutors(res.data);

    } catch (err) {
      console.error(err);
    }
  };

  // -----------------------------
  // ✔ ENDPOINTS CORREGIDOS (POST)
  // -----------------------------

  const handleApproveTutor = async (tutorId: number) => {
    try {
      await axios.post(
        `http://localhost:8000/api/tutors/admin/${tutorId}/approve/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
          },
        }
      );

      loadTutors();
      toast({ title: "Tutor aprobado exitosamente" });

    } catch (err) {
      console.error(err);
      toast({ title: "Error al aprobar tutor", variant: "destructive" });
    }
  };

  const handleRejectTutor = async (tutorId: number) => {
    try {
      await axios.post(
        `http://localhost:8000/api/tutors/admin/${tutorId}/reject/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
          },
        }
      );

      loadTutors();
      toast({ title: "Tutor rechazado", variant: "destructive" });

    } catch (err) {
      console.error(err);
      toast({ title: "Error al rechazar tutor", variant: "destructive" });
    }
  };

  const handleDeleteTutor = async (tutorId: number) => {
    try {
      await axios.delete(
        `http://localhost:8000/api/tutors/admin/${tutorId}/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access")}`,
          },
        }
      );

      loadTutors();
      toast({ title: "Tutor eliminado del sistema" });

    } catch (err) {
      console.error(err);
      toast({ title: "Error al eliminar tutor", variant: "destructive" });
    }
  };

  // ✨ materias (subjects)
  const popularSubjects = tutors
    .flatMap((tutor) =>
      tutor.subjects
        ? tutor.subjects.split(",").map((s: string) => s.trim())
        : []
    )
    .reduce((acc: any, subject: string) => {
      acc[subject] = (acc[subject] || 0) + 1;
      return acc;
    }, {});

  const topSubjects = Object.entries(popularSubjects)
    .sort(([, a]: any, [, b]: any) => b - a)
    .slice(0, 5);

  const approvedTutors = tutors.filter(
    (t) => t.status === "approved" && t.lat && t.lng
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Panel de Administración</h1>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tutores</p>
                <p className="text-3xl font-bold text-primary">
                  {tutors.length}
                </p>
              </div>
              <Users className="w-12 h-12 text-primary/20" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Estudiantes</p>
                <p className="text-3xl font-bold text-secondary">
                  {students.length}
                </p>
              </div>
              <Users className="w-12 h-12 text-secondary/20" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Clases Agendadas
                </p>
                <p className="text-3xl font-bold text-accent">
                  {sessions.length}
                </p>
              </div>
              <BookOpen className="w-12 h-12 text-accent/20" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Aprobaciones Pendientes
                </p>
                <p className="text-3xl font-bold text-orange-500">
                  {tutors.filter((t) => t.status === "pending").length}
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-orange-500/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* MAPA */}
      {approvedTutors.length > 0 && (
        <Card className="shadow-card mb-8">
          <CardHeader>
            <CardTitle>Ubicación de Tutores Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <MapView
              startPoint={{
                lat: approvedTutors[0].lat,
                lng: approvedTutors[0].lng,
                label: "Tutores activos",
              }}
              height="400px"
            />
            <p className="text-sm text-muted-foreground mt-2">
              Visualización general de tutores aprobados
            </p>
          </CardContent>
        </Card>
      )}

      {/* MATERIAS MÁS POPULARES */}
      {topSubjects.length > 0 && (
        <Card className="shadow-card mb-8">
          <CardHeader>
            <CardTitle>Materias Más Populares</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topSubjects.map(([subject, count]: any, index) => (
                <div key={subject} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full gradient-hero text-white flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <span className="font-medium">{subject}</span>
                  </div>
                  <Badge variant="secondary">{count} tutores</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* GESTIÓN DE TUTORES */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Gestión de Tutores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tutors.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No hay tutores registrados
              </p>
            ) : (
              tutors.map((tutor) => (
                <div
                  key={tutor.id}
                  className="border rounded-lg p-4 flex items-start gap-4"
                >
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${tutor.user.email}`}
                    alt={tutor.user.full_name}
                    className="w-16 h-16 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {tutor.user.full_name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {tutor.specialty}
                        </p>
                      </div>

                      <Badge
                        variant={
                          tutor.status === "approved"
                            ? "default"
                            : tutor.status === "pending"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {tutor.status === "approved"
                          ? "Aprobado"
                          : tutor.status === "pending"
                          ? "Pendiente"
                          : "Rechazado"}
                      </Badge>
                    </div>

                    <p className="text-sm mb-2">
                      {tutor.user.email} • {tutor.user.phone}
                    </p>

                    <p className="text-sm text-muted-foreground mb-3">
                      {tutor.bio}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-3">
                      {tutor.subjects
                        ?.split(",")
                        .slice(0, 3)
                        .map((sub: string) => (
                          <Badge key={sub} variant="outline">
                            {sub.trim()}
                          </Badge>
                        ))}
                    </div>

                    <div className="flex gap-2">
                      {tutor.status !== "approved" && (
                        <Button
                          size="sm"
                          onClick={() => handleApproveTutor(tutor.id)}
                          className="gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Aprobar
                        </Button>
                      )}

                      {tutor.status !== "rejected" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectTutor(tutor.id)}
                          className="gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          Rechazar
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteTutor(tutor.id)}
                        className="gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Eliminar
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
