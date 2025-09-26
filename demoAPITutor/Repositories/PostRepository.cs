using demoAPITutor.Data;
using demoAPITutor.DTOs.Request;
using demoAPITutor.Models;
using Microsoft.EntityFrameworkCore;

namespace demoAPITutor.Repositories
{
    public class PostRepository : IPostRepository
    {
        private readonly ApplicationDbContext _context;
        public PostRepository(ApplicationDbContext context)
        {
            _context = context;
        }
        public async Task AddAsync(Post entity)
        {
            _context.Posts.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var post = await _context.Posts.FindAsync(id);
            if (post == null)
            {
                throw new KeyNotFoundException($"Post with id {id} not found.");
            }
            _context.Posts.Remove(post);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Post>> GetAllAsync()
        {
            return await _context.Posts
                .Include(p => p.User)
                .Include(p => p.Subject)
                .Include(p => p.Grade)
                .Include(p => p.Requests)
                .Where(p => p.PostStatus == Enums.PostStatus.Active)
                .ToListAsync();
        }

        public async Task<List<Post>> GetAllPostByStudent()
        {
            return await _context.Posts
                .Include(p => p.User)
                .Include(p => p.Subject)
                .Include(p => p.Grade)
                .Include(p => p.Requests)
                .Where(p => p.User.Role == Enums.UserRole.Student)
                .Where(p => p.PostStatus == Enums.PostStatus.Active)
                .ToListAsync();
        }
        public async Task<List<Post>> GetAllPostByTutor()
        {
            return await _context.Posts
                .Include(p => p.User)
                .Include(p => p.Subject)
                .Include(p => p.Grade)
                .Include(p => p.Requests)
                .Where(p => p.User.Role == Enums.UserRole.Tutor)
                .Where(p => p.PostStatus == Enums.PostStatus.Active)
                .ToListAsync();
        }

        public async Task<Post> GetByIdAsync(int id)
        {
            return await _context.Posts
                .Include(p => p.User)
                .Include(p => p.Subject)
                .Include(p => p.Grade)
                .Include(p => p.Requests)
                .Where(p => p.PostStatus == Enums.PostStatus.Active)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task UpdateAsync(Post entity)
        {
            _context.Posts.Update(entity);
            await _context.SaveChangesAsync();
        }


        public async Task<List<Post>> SearchPostsAsync(PostSearchRequest request, string userRole)
        {
            var query = _context.Posts
                .Include(p => p.User)
                .Include(p => p.Subject)
                .Include(p => p.Grade)
                .Include(p => p.Requests)
                .Where(p => p.PostStatus == Enums.PostStatus.Active);



            if (userRole == Enums.UserRole.Student.ToString())
            {
                query = query.Where(p => p.User.Role == Enums.UserRole.Tutor);
            }
            else if (userRole == Enums.UserRole.Tutor.ToString())
            {
                query = query.Where(p => p.User.Role == Enums.UserRole.Student);
            }


            if (!string.IsNullOrWhiteSpace(request.Subject))
            {
                query = query.Where(p => p.Subject.Name.ToLower().Contains(request.Subject.ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(request.Grade))
            {
                query = query.Where(p => p.Grade.Name.ToLower().Contains(request.Grade.ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(request.Address))
            {
                query = query.Where(p => p.Address.ToLower().Contains(request.Address.ToLower()));
            }

            if (request.MinPrice.HasValue)
            {
                query = query.Where(p => p.Price >= request.MinPrice.Value);
            }

            if (request.MaxPrice.HasValue)
            {
                query = query.Where(p => p.Price <= request.MaxPrice.Value);
            }

            var results = await query.ToListAsync();
            Console.WriteLine($"Search results count: {results.Count}");
            Console.WriteLine(query.ToQueryString());

            return results;
        }

        public class PostRes
        {
            public List<Post> Posts { get; set; }
            public int PageTotal { get; set; }
            public int PageIndex { get; set; }
        }

        public async Task<PostRes> GetAllPostByUserName(string username, int pageIndex, int pageSize)
        {
            var posts = await _context.Posts.Where(x => x.User.Username.Contains(username)).ToListAsync();

            var pageTotal = posts.Count();
            var result = posts.Skip(pageSize * pageIndex - 1).Take(pageSize).ToList();
            var PageIndex = pageIndex;

            return new PostRes
            {
                Posts = result,
                PageTotal = pageTotal,
                PageIndex = PageIndex
            };

        }

        public async Task<List<Post>> GetAllPostByUsername(string username)
        {
            var posts = await _context.Posts.Where(x => x.User.Username == username).Include(x => x.User).Include(x => x.Subject).Include(x => x.Grade).ToListAsync();

            return posts;

        }
    }
}
