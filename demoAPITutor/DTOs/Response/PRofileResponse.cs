using demoAPITutor.Enums;
using System.Text.Json.Serialization;

namespace demoAPITutor.DTOs.Response
{
    public class PRofileResponse
    {
        public int ProfileId { get; set; }
        public string FullName { get; set; }
        public string? Description { get; set; }
        [JsonConverter(typeof(JsonStringEnumConverter))]
        public Location? Location { get; set; }
        public int? Grade { get; set; }
    }
}
