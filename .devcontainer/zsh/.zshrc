# Why: ZDOTDIR is this folder, so the history and the completion cache go to the home folder, never
# into the repository.
HISTFILE="$HOME/.zsh_history"
ZSH_COMPDUMP="$HOME/.zcompdump"

export ZSH="$HOME/.oh-my-zsh"
ZSH_THEME=""
DISABLE_MAGIC_FUNCTIONS=true
zstyle ':omz:update' mode disabled
plugins=(
  git
)
source "$ZSH/oh-my-zsh.sh"

export BAT_THEME="TwoDark"

alias ls="eza --icons --group-directories-first"
alias ll="eza -l --icons --git --group-directories-first"
alias la="eza -la --icons --git --group-directories-first"
alias lt="eza --tree --level=2 --icons --git-ignore"
alias cat="bat --paging=never"
alias top="btop"
alias lg="lazygit"

export FZF_DEFAULT_COMMAND='fd --type f --hidden --follow --exclude .git'
export FZF_CTRL_T_COMMAND="$FZF_DEFAULT_COMMAND"
export FZF_ALT_C_COMMAND='fd --type d --hidden --follow --exclude .git'
export FZF_DEFAULT_OPTS='--height 40% --layout=reverse --border --info=inline'
export FZF_CTRL_T_OPTS="--preview 'bat -n --color=always --line-range :500 {}'"
source <(fzf --zsh)

eval "$(starship init zsh)"

source /usr/share/zsh-autosuggestions/zsh-autosuggestions.zsh
# Why: zsh-syntax-highlighting is sourced last, after every widget it wraps.
source /usr/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh
