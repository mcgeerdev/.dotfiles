local parsers = {
	"bash",
	"c",
	"diff",
	"html",
	"lua",
	"luadoc",
	"markdown",
	"markdown_inline",
	"query",
	"vim",
	"vimdoc",
	"go",
	"terraform",
	"hcl",
}

-- Filetypes that keep Vim's regex highlighting on top of treesitter's.
local regex_highlighting = { terraform = true, go = true }

return {
	"nvim-treesitter/nvim-treesitter",
	branch = "main",
	lazy = false, -- the main branch does not support lazy-loading
	build = ":TSUpdate",
	config = function()
		local ts = require("nvim-treesitter")
		ts.install(parsers) -- does nothing for parsers already installed

		local function start(buf, lang)
			if not vim.api.nvim_buf_is_valid(buf) or not pcall(vim.treesitter.start, buf, lang) then
				return
			end
			local ft = vim.bo[buf].filetype
			if regex_highlighting[ft] then
				vim.bo[buf].syntax = "ON"
			end
			if ft ~= "ruby" then
				vim.bo[buf].indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
			end
		end

		vim.api.nvim_create_autocmd("FileType", {
			group = vim.api.nvim_create_augroup("treesitter-start", { clear = true }),
			callback = function(args)
				local lang = vim.treesitter.language.get_lang(args.match)
				if not lang then
					return
				end
				if vim.treesitter.language.add(lang) then
					start(args.buf, lang)
				elseif vim.tbl_contains(ts.get_available(), lang) then
					-- Install a missing parser the first time its filetype opens.
					ts.install(lang):await(vim.schedule_wrap(function()
						start(args.buf, lang)
					end))
				end
			end,
		})
	end,
}
