using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using backend.Data;
using backend.Repositories;
using backend.Services;

// Fix Npgsql DateTime handling for EF Core
AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

var builder = WebApplication.CreateBuilder(args);

// ── Database ───────────────────────────────────────────────
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Host=localhost;Port=5432;Database=transport_db;Username=postgres;Password=postgres";

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// ── Repositories (scoped) ──────────────────────────────────
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IStudentProfileRepository, StudentProfileRepository>();
builder.Services.AddScoped<IDriverProfileRepository, DriverProfileRepository>();
builder.Services.AddScoped<IRouteRepository, RouteRepository>();
builder.Services.AddScoped<IStopRepository, StopRepository>();
builder.Services.AddScoped<IRouteStopRepository, RouteStopRepository>();
builder.Services.AddScoped<IScheduleRepository, ScheduleRepository>();
builder.Services.AddScoped<IBusRepository, BusRepository>();
builder.Services.AddScoped<IAffectationRepository, AffectationRepository>();
builder.Services.AddScoped<IStudentSubscriptionRepository, StudentSubscriptionRepository>();
builder.Services.AddScoped<ITripRepository, TripRepository>();
builder.Services.AddScoped<IIncidentRepository, IncidentRepository>();
builder.Services.AddScoped<INotificationRepository, NotificationRepository>();

// ── Services (scoped) ──────────────────────────────────────
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IStudentProfileService, StudentProfileService>();
builder.Services.AddScoped<IDriverProfileService, DriverProfileService>();
builder.Services.AddScoped<IRouteService, RouteService>();
builder.Services.AddScoped<IStopService, StopService>();
builder.Services.AddScoped<IRouteStopService, RouteStopService>();
builder.Services.AddScoped<IScheduleService, ScheduleService>();
builder.Services.AddScoped<IBusService, BusService>();
builder.Services.AddScoped<IAffectationService, AffectationService>();
builder.Services.AddScoped<IBusAssignmentService, BusAssignmentService>(); // backward compat
builder.Services.AddScoped<IStudentSubscriptionService, StudentSubscriptionService>();
builder.Services.AddScoped<ITripService, TripService>();
builder.Services.AddScoped<IIncidentService, IncidentService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IAnalyticsService, AnalyticsService>();
builder.Services.AddScoped<INotificationService, NotificationService>();

// ── JWT Authentication ─────────────────────────────────────
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "UniTransitSuperSecretKey2026!@#$%^&*()";
var key = Encoding.UTF8.GetBytes(jwtSecret);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "UniTransit",
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "UniTransitApp",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});
builder.Services.AddAuthorization();

// ── Controllers + JSON ─────────────────────────────────────
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull;
    });

// ── CORS ───────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// ── Seed admin user ────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    try
    {
        db.Database.EnsureCreated();
        if (!db.Users.Any(u => u.Email == "admin@unitransit.dz"))
        {
            db.Users.Add(new backend.Models.User
            {
                Email = "admin@unitransit.dz",
                Password = BCrypt.Net.BCrypt.HashPassword("Admin@2026"),
                FirstName = "Admin",
                LastName = "System",
                Role = backend.Models.UserRole.ADMIN
            });
            db.SaveChanges();
        }

        // Seed sample notifications
        if (!db.Notifications.Any())
        {
            db.Notifications.AddRange(
                new backend.Models.Notification { Type = backend.Models.NotificationType.ALERT, Title = "Panne moteur \u2014 Bus B-4521", Description = "Le bus B-4521 signale une panne moteur sur la ligne L3 (Campus Central \u2192 Facult\u00e9 de M\u00e9decine). Remplacement d\u00e9p\u00each\u00e9.", IsRead = false, CreatedAt = DateTime.UtcNow.AddMinutes(-5) },
                new backend.Models.Notification { Type = backend.Models.NotificationType.SUCCESS, Title = "Trajet compl\u00e9t\u00e9 \u2014 Ligne L1", Description = "Le trajet R\u00e9sidence Universitaire \u2192 P\u00f4le Technologique de 08:00 est arriv\u00e9 \u00e0 l'heure avec 42 \u00e9tudiants.", IsRead = false, CreatedAt = DateTime.UtcNow.AddMinutes(-12) },
                new backend.Models.Notification { Type = backend.Models.NotificationType.WARNING, Title = "Retard d\u00e9tect\u00e9 \u2014 Ligne L2", Description = "Le bus B-7892 accuse un retard de 15 minutes d\u00fb aux embouteillages pr\u00e8s de la biblioth\u00e8que centrale.", IsRead = false, CreatedAt = DateTime.UtcNow.AddMinutes(-25) },
                new backend.Models.Notification { Type = backend.Models.NotificationType.INFO, Title = "Nouvel abonnement valid\u00e9", Description = "L'\u00e9tudiant Mohamed Kaci (Matricule: 20231548) a activ\u00e9 son abonnement annuel pour la ligne L1.", IsRead = true, CreatedAt = DateTime.UtcNow.AddHours(-1) },
                new backend.Models.Notification { Type = backend.Models.NotificationType.ALERT, Title = "Incident de s\u00e9curit\u00e9 \u2014 Surcharge", Description = "Incident de surcharge signal\u00e9 sur le bus B-3201 \u00e0 l'arr\u00eat 'Facult\u00e9 des Sciences' (capacit\u00e9 d\u00e9pass\u00e9e de 15%).", IsRead = false, CreatedAt = DateTime.UtcNow.AddHours(-1).AddMinutes(-30) },
                new backend.Models.Notification { Type = backend.Models.NotificationType.SUCCESS, Title = "Maintenance termin\u00e9e \u2014 Bus B-1100", Description = "Le bus B-1100 (Flotte Nord) a termin\u00e9 sa r\u00e9vision mensuelle et est pr\u00eat pour le service.", IsRead = true, CreatedAt = DateTime.UtcNow.AddHours(-2) },
                new backend.Models.Notification { Type = backend.Models.NotificationType.WARNING, Title = "Alerte M\u00e9t\u00e9o \u2014 Perturbations", Description = "Fortes pluies pr\u00e9vues ce soir. Veuillez informer les chauffeurs d'adapter leur vitesse sur les lignes p\u00e9riurbaines.", IsRead = true, CreatedAt = DateTime.UtcNow.AddHours(-3) },
                new backend.Models.Notification { Type = backend.Models.NotificationType.INFO, Title = "Mise \u00e0 jour syst\u00e8me de carte", Description = "Le syst\u00e8me de scan des cartes \u00e9tudiantes (RFID) a \u00e9t\u00e9 mis \u00e0 jour avec succ\u00e8s sur tous les terminaux.", IsRead = true, CreatedAt = DateTime.UtcNow.AddHours(-5) }
            );
            db.SaveChanges();
        }
    }
    catch { /* DB may not be ready yet — seed on first successful connection */ }
}

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
