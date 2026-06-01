using Microsoft.EntityFrameworkCore;
using backend.Models;
using Route = backend.Models.Route;

namespace backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<StudentProfile> StudentProfiles => Set<StudentProfile>();
        public DbSet<DriverProfile> DriverProfiles => Set<DriverProfile>();
        public DbSet<Route> Routes => Set<Route>();
        public DbSet<Stop> Stops => Set<Stop>();
        public DbSet<RouteStop> RouteStops => Set<RouteStop>();
        public DbSet<Schedule> Schedules => Set<Schedule>();
        public DbSet<Bus> Buses => Set<Bus>();
        public DbSet<Affectation> Affectations => Set<Affectation>();
        public DbSet<StudentSubscription> StudentSubscriptions => Set<StudentSubscription>();
        public DbSet<Trip> Trips => Set<Trip>();
        public DbSet<Incident> Incidents => Set<Incident>();
        public DbSet<Notification> Notifications => Set<Notification>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ── Users ──────────────────────────────────────────────
            modelBuilder.Entity<User>(entity =>
            {
                entity.ToTable("users");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.Email).HasColumnName("email").IsRequired().HasMaxLength(255);
                entity.Property(e => e.Password).HasColumnName("password").IsRequired().HasMaxLength(255);
                entity.Property(e => e.FirstName).HasColumnName("first_name").IsRequired().HasMaxLength(100);
                entity.Property(e => e.LastName).HasColumnName("last_name").IsRequired().HasMaxLength(100);
                entity.Property(e => e.Role).HasColumnName("role")
                    .HasConversion<string>()
                    .IsRequired();

                entity.HasIndex(e => e.Email).IsUnique();
            });

            // ── StudentProfiles ────────────────────────────────────
            modelBuilder.Entity<StudentProfile>(entity =>
            {
                entity.ToTable("student_profiles");
                entity.HasKey(e => e.UserId);
                entity.Property(e => e.UserId).HasColumnName("user_id");
                entity.Property(e => e.StudentNumber).HasColumnName("student_number").IsRequired().HasMaxLength(50);
                entity.Property(e => e.FieldOfStudy).HasColumnName("field_of_study").IsRequired().HasMaxLength(200);
                entity.Property(e => e.Level).HasColumnName("level").IsRequired().HasMaxLength(50);

                entity.HasOne(e => e.User)
                    .WithOne(u => u.StudentProfile)
                    .HasForeignKey<StudentProfile>(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(e => e.StudentNumber).IsUnique();
            });

            // ── DriverProfiles ─────────────────────────────────────
            modelBuilder.Entity<DriverProfile>(entity =>
            {
                entity.ToTable("driver_profiles");
                entity.HasKey(e => e.UserId);
                entity.Property(e => e.UserId).HasColumnName("user_id");
                entity.Property(e => e.LicenseNumber).HasColumnName("license_number").IsRequired().HasMaxLength(50);
                entity.Property(e => e.HiringDate).HasColumnName("hiring_date").IsRequired();

                entity.HasOne(e => e.User)
                    .WithOne(u => u.DriverProfile)
                    .HasForeignKey<DriverProfile>(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(e => e.LicenseNumber).IsUnique();
            });

            // ── Routes ─────────────────────────────────────────────
            modelBuilder.Entity<Route>(entity =>
            {
                entity.ToTable("routes");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.Code).HasColumnName("code").IsRequired().HasMaxLength(20);
                entity.Property(e => e.Name).HasColumnName("name").IsRequired().HasMaxLength(200);
                entity.Property(e => e.DeparturePoint).HasColumnName("departure_point").IsRequired().HasMaxLength(200);
                entity.Property(e => e.ArrivalPoint).HasColumnName("arrival_point").IsRequired().HasMaxLength(200);

                entity.HasIndex(e => e.Code).IsUnique();
            });

            // ── Stops ──────────────────────────────────────────────
            modelBuilder.Entity<Stop>(entity =>
            {
                entity.ToTable("stops");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.Name).HasColumnName("name").IsRequired().HasMaxLength(200);
                entity.Property(e => e.Location).HasColumnName("location").IsRequired().HasMaxLength(300);
                entity.Property(e => e.Latitude).HasColumnName("latitude");
                entity.Property(e => e.Longitude).HasColumnName("longitude");
            });

            // ── RouteStops ─────────────────────────────────────────
            modelBuilder.Entity<RouteStop>(entity =>
            {
                entity.ToTable("route_stops");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.RouteId).HasColumnName("route_id");
                entity.Property(e => e.StopId).HasColumnName("stop_id");
                entity.Property(e => e.StopOrder).HasColumnName("stop_order");

                entity.HasOne(e => e.Route)
                    .WithMany(r => r.RouteStops)
                    .HasForeignKey(e => e.RouteId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Stop)
                    .WithMany(s => s.RouteStops)
                    .HasForeignKey(e => e.StopId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(e => new { e.RouteId, e.StopId, e.StopOrder }).IsUnique();
            });

            // ── Schedules ──────────────────────────────────────────
            modelBuilder.Entity<Schedule>(entity =>
            {
                entity.ToTable("schedules");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.RouteId).HasColumnName("route_id");
                entity.Property(e => e.DayOfWeek).HasColumnName("day_of_week").IsRequired().HasMaxLength(20);
                entity.Property(e => e.DepartureTime).HasColumnName("departure_time").IsRequired();
                entity.Property(e => e.ArrivalTime).HasColumnName("arrival_time").IsRequired();

                entity.HasOne(e => e.Route)
                    .WithMany(r => r.Schedules)
                    .HasForeignKey(e => e.RouteId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // ── Buses ──────────────────────────────────────────────
            modelBuilder.Entity<Bus>(entity =>
            {
                entity.ToTable("buses");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.LicensePlate).HasColumnName("license_plate").IsRequired().HasMaxLength(20);
                entity.Property(e => e.Brand).HasColumnName("brand").IsRequired().HasMaxLength(100);
                entity.Property(e => e.MaxCapacity).HasColumnName("max_capacity").IsRequired();
                entity.Property(e => e.Status).HasColumnName("status")
                    .HasConversion<string>()
                    .IsRequired();

                entity.HasIndex(e => e.LicensePlate).IsUnique();
            });

            // ── Affectations ───────────────────────────────────────
            modelBuilder.Entity<Affectation>(entity =>
            {
                entity.ToTable("affectations");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.BusId).HasColumnName("bus_id");
                entity.Property(e => e.DriverId).HasColumnName("driver_id");
                entity.Property(e => e.RouteId).HasColumnName("route_id");
                entity.Property(e => e.ScheduleId).HasColumnName("schedule_id");
                entity.Property(e => e.StartDate).HasColumnName("start_date").IsRequired();
                entity.Property(e => e.EndDate).HasColumnName("end_date");
                entity.Property(e => e.IsArchived).HasColumnName("is_archived").IsRequired().HasDefaultValue(false);
                entity.Property(e => e.ArchivedAt).HasColumnName("archived_at");
                entity.Property(e => e.ArchiveReason).HasColumnName("archive_reason").HasMaxLength(500);

                entity.HasOne(e => e.Bus)
                    .WithMany(b => b.Affectations)
                    .HasForeignKey(e => e.BusId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Driver)
                    .WithMany(d => d.Affectations)
                    .HasForeignKey(e => e.DriverId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Route)
                    .WithMany(r => r.Affectations)
                    .HasForeignKey(e => e.RouteId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Schedule)
                    .WithMany(s => s.Affectations)
                    .HasForeignKey(e => e.ScheduleId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(e => e.IsArchived);
                entity.HasIndex(e => new { e.RouteId, e.IsArchived });
            });

            // ── StudentSubscriptions ───────────────────────────────
            modelBuilder.Entity<StudentSubscription>(entity =>
            {
                entity.ToTable("student_subscriptions");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.StudentId).HasColumnName("student_id");
                entity.Property(e => e.AffectationId).HasColumnName("affectation_id");
                entity.Property(e => e.StartDate).HasColumnName("start_date").IsRequired();
                entity.Property(e => e.EndDate).HasColumnName("end_date").IsRequired();
                entity.Property(e => e.IsActive).HasColumnName("is_active").IsRequired();
                entity.Property(e => e.Status).HasColumnName("status").IsRequired().HasMaxLength(20).HasDefaultValue("PENDING");

                entity.HasOne(e => e.Student)
                    .WithMany(s => s.Subscriptions)
                    .HasForeignKey(e => e.StudentId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Affectation)
                    .WithMany(a => a.Subscriptions)
                    .HasForeignKey(e => e.AffectationId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(e => new { e.StudentId, e.IsActive });
            });

            // ── Trips ──────────────────────────────────────────────
            modelBuilder.Entity<Trip>(entity =>
            {
                entity.ToTable("trips");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.AffectationId).HasColumnName("affectation_id");
                entity.Property(e => e.TripDate).HasColumnName("trip_date").IsRequired();
                entity.Property(e => e.ActualDeparture).HasColumnName("actual_departure");
                entity.Property(e => e.ActualArrival).HasColumnName("actual_arrival");
                entity.Property(e => e.OccupancyCount).HasColumnName("occupancy_count").IsRequired();

                entity.HasOne(e => e.Affectation)
                    .WithMany(a => a.Trips)
                    .HasForeignKey(e => e.AffectationId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(e => new { e.AffectationId, e.TripDate });
            });

            // ── Incidents ──────────────────────────────────────────
            modelBuilder.Entity<Incident>(entity =>
            {
                entity.ToTable("incidents");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.TripId).HasColumnName("trip_id").IsRequired(false);
                entity.Property(e => e.ReportedBy).HasColumnName("reported_by");
                entity.Property(e => e.Category).HasColumnName("category").IsRequired().HasMaxLength(100);
                entity.Property(e => e.Description).HasColumnName("description").IsRequired().HasMaxLength(1000);
                entity.Property(e => e.Status).HasColumnName("status")
                    .HasConversion<string>()
                    .IsRequired();

                entity.HasOne(e => e.Trip)
                    .WithMany(t => t.Incidents)
                    .HasForeignKey(e => e.TripId)
                    .IsRequired(false)
                    .OnDelete(DeleteBehavior.SetNull);

                entity.HasOne(e => e.Reporter)
                    .WithMany(u => u.ReportedIncidents)
                    .HasForeignKey(e => e.ReportedBy)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(e => e.TripId);
                entity.HasIndex(e => e.Status);
            });

            // ── Notifications ─────────────────────────────────────
            modelBuilder.Entity<Notification>(entity =>
            {
                entity.ToTable("notifications");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.Type).HasColumnName("type")
                    .HasConversion<string>()
                    .IsRequired();
                entity.Property(e => e.Title).HasColumnName("title").IsRequired().HasMaxLength(300);
                entity.Property(e => e.Description).HasColumnName("description").IsRequired().HasMaxLength(1000);
                entity.Property(e => e.IsRead).HasColumnName("is_read").IsRequired();
                entity.Property(e => e.CreatedAt).HasColumnName("created_at").IsRequired();

                entity.HasIndex(e => e.IsRead);
                entity.HasIndex(e => e.CreatedAt);
            });
        }
    }
}
