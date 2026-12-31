using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NaturoConnect.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddHospitalPhone : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Phone",
                table: "Hospitals",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Phone",
                table: "Hospitals");
        }
    }
}
