-- RPC for atomic score increment
create or replace function increment_player_score(row_id uuid, amount int)
returns void as $$
begin
  update session_players 
  set score = score + amount,
      streak = streak + 1
  where id = row_id;
end;
$$ language plpgsql;
