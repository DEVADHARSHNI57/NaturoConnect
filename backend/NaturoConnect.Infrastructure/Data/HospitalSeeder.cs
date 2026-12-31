using Microsoft.EntityFrameworkCore;
using NaturoConnect.Domain.Entities;

namespace NaturoConnect.Infrastructure.Data;

public sealed record HospitalSeedResult(int StatesAdded, int CitiesAdded, int HospitalsAdded);

public static class HospitalSeeder
{
    private const string StateName = "Tamil Nadu";
    private const string StateCode = "TN";

    // Transcribed from "Naturopathy Hospitals in Tamil Nadu.pdf" (prepared 30 December 2026
    // from Google Places listings). The source is a selection, not a complete directory.
    private static readonly IReadOnlyList<SeedHospital> SeedHospitals =
    [
        new("Government Yoga and Naturopathy Medical College and Hospital", "Chennai", "Arignar Anna Indian Medicine Campus, Arumbakkam, Chennai 600106", "044 2614 3621"),
        new("Yuva Nature Cure Hospital", "Chennai", "50A, Seethammal Road, Alwarpet, Chennai 600018", "99623 30798"),
        new("Dr. Iswarya's Nature Cure Center", "Chennai", "44/1, Venkatakrishna Road, Mandaveli, Chennai 600028", "97907 88850"),
        new("Arogya Nature Cure", "Chennai", "1, Bajanai Koil Street, East Tambaram, Chennai 600059", "73972 56788"),
        new("JSS Nature Cure & Yoga Hospital", "Coimbatore", "Palakkad Road, Navakkarai, Coimbatore 641105", "90033 43514"),
        new("RK Nature Cure Home", "Coimbatore", "12, Krishna Layout Road, Ganapathy, Coimbatore 641006", "0422 433 0337"),
        new("Punarva Natural Healthcare Centre", "Coimbatore", "Opposite KMCH Hospital, Kovilpalayam 641107", "93632 42525"),
        new("Shri Jayarangha Naturopathy & Yoga Hospital", "Trichy", "39, 8th Cross, 5th Main Road, Srinivasa Nagar, Trichy 620017", "91501 51599"),
        new("Keep Fit Naturopathy Hospital", "Madurai", "4, Lake Avenue 2nd Street, Natham Road, Madurai 625014", "73977 46129"),
        new("YON and VEDH'S NatureCure Lifestyle Hospital", "Madurai", "Meenakshi Nagar, near Decathlon, Madurai 625007", "84384 14070"),
        new("Vivekanandha Nature Cure Hospital", "Sankagiri", "NH 544, Veerachipalayam Road, Sankagiri 637303", "94433 16526"),
        new("Aishwaryam Nature Cure Hospital & Yoga Centre", "Salem", "3/1, Gokul Nagar, Chinna Thirupathi, Salem 636008", "98657 12057"),
        new("Sri Gokulnatha Mission Naturopathy and Yoga Hospital", "Namakkal", "Chavadi Street, R.P. Pudur, Namakkal 637001", "94432 94858"),
        new("Cauvery Nature Cure Centre", "Komarapalayam", "Agraharam, Pallipalayam, Komarapalayam 638008", "95142 95242")
    ];

    public static async Task<HospitalSeedResult> SeedAsync(
        ApplicationDbContext context,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(context);

        var statesAdded = 0;
        var citiesAdded = 0;
        var hospitalsAdded = 0;

        var state = await context.States
            .FirstOrDefaultAsync(
                item => item.Code == StateCode || item.Name == StateName,
                cancellationToken);

        if (state is null)
        {
            state = new State
            {
                Name = StateName,
                Code = StateCode
            };
            context.States.Add(state);
            await context.SaveChangesAsync(cancellationToken);
            statesAdded++;
        }

        var cities = (await context.Cities
                .Where(city => city.StateId == state.StateId)
                .ToListAsync(cancellationToken))
            .ToDictionary(city => city.Name, StringComparer.OrdinalIgnoreCase);

        foreach (var cityName in SeedHospitals
                     .Select(hospital => hospital.City)
                     .Distinct(StringComparer.OrdinalIgnoreCase))
        {
            if (cities.ContainsKey(cityName))
            {
                continue;
            }

            var city = new City
            {
                Name = cityName,
                StateId = state.StateId
            };
            context.Cities.Add(city);
            cities[cityName] = city;
            citiesAdded++;
        }

        if (citiesAdded > 0)
        {
            await context.SaveChangesAsync(cancellationToken);
        }

        var cityIds = cities.Values.Select(city => city.CityId).ToList();
        var existingHospitals = (await context.Hospitals
                .Where(hospital => cityIds.Contains(hospital.CityId))
                .ToListAsync(cancellationToken))
            .Select(hospital => (hospital.Name, hospital.CityId))
            .ToHashSet();

        foreach (var seed in SeedHospitals)
        {
            var city = cities[seed.City];
            if (!existingHospitals.Add((seed.Name, city.CityId)))
            {
                continue;
            }

            context.Hospitals.Add(new Hospital
            {
                Name = seed.Name,
                Address = seed.Address,
                Phone = seed.Phone,
                CityId = city.CityId
            });
            hospitalsAdded++;
        }

        if (hospitalsAdded > 0)
        {
            await context.SaveChangesAsync(cancellationToken);
        }

        return new HospitalSeedResult(statesAdded, citiesAdded, hospitalsAdded);
    }

    private sealed record SeedHospital(string Name, string City, string Address, string Phone);
}
