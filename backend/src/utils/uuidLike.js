const UUID_LIKE_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

function isUuidLike(value) {
  return UUID_LIKE_REGEX.test(String(value || ''));
}

module.exports = { UUID_LIKE_REGEX, isUuidLike };
