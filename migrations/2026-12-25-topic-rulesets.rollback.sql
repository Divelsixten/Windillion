-- Rollback for topic_rulesets206.
-- Note: Only run after reverting to a settings version that has topicPromptsEnabled = false
-- (or after reverting the worker), so no active job references a ruleset hash.
DROP TABLE IF EXISTS topic_rulesets206;
