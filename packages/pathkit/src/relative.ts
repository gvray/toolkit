import normalize from './normalize';

const toSegments = (p: string): string[] => (p === '.' ? [] : p.split('/').filter(Boolean));

/**
 * 根据当前工作目录，计算从 from 到 to 的相对路径。
 *
 * @param from - 源路径
 * @param to - 目标路径
 * @returns 相对路径
 *
 * @example
 * relative('/data/orandea/test/aaa', '/data/orandea/impl/bbb')   // => '../../impl/bbb'
 * relative('/foo/bar/baz', '/foo/bar/baz')                       // => ''
 * relative('/foo/bar/baz', '/foo/bar/baz/')                      // => ''
 * relative('/foo/bar/baz', '/foo/bar/baz/file.txt')             // => 'file.txt'
 *
 * @since 1.0.0
 */
const relative = (from: string, to: string): string => {
  if (typeof from !== 'string' || typeof to !== 'string') {
    throw new TypeError('Arguments must be strings');
  }

  // 处理空路径
  if (!from) {
    return to ? normalize(to) : '';
  }
  if (!to) {
    // 计算从 from 到根目录的相对路径
    const normalizedFrom = normalize(from);
    const fromParts = toSegments(normalizedFrom);
    const driveOffset = /^[A-Za-z]:$/.test(fromParts[0] || '') ? 1 : 0;
    return fromParts
      .slice(driveOffset)
      .map(() => '..')
      .join('/');
  }

  // 规范化路径（解析 "."、".." 和分隔符）
  const normalizedFrom = normalize(from);
  const normalizedTo = normalize(to);

  // 检查是否是不同的驱动器路径 (Windows)
  const fromDrive = normalizedFrom.match(/^([A-Za-z]:)/);
  const toDrive = normalizedTo.match(/^([A-Za-z]:)/);

  if (fromDrive && toDrive && fromDrive[1].toLowerCase() !== toDrive[1].toLowerCase()) {
    // 不同驱动器，返回绝对路径
    return normalizedTo;
  }

  if (Boolean(fromDrive) !== Boolean(toDrive)) {
    return normalizedTo;
  }

  // 检查是否是不同根的路径 (Unix 和 Windows 混合)
  const fromIsAbsolute = normalizedFrom.startsWith('/');
  const toIsAbsolute = normalizedTo.startsWith('/');

  if (fromIsAbsolute !== toIsAbsolute) {
    // 一个是绝对路径，一个是相对路径，返回绝对路径
    return normalizedTo;
  }

  // 分割路径为片段
  const fromParts = toSegments(normalizedFrom);
  const toParts = toSegments(normalizedTo);

  // 找到共同的前缀长度
  let commonLength = 0;
  const minLength = Math.min(fromParts.length, toParts.length);

  while (
    commonLength < minLength &&
    (commonLength === 0 && fromDrive && toDrive
      ? fromParts[0].toLowerCase() === toParts[0].toLowerCase()
      : fromParts[commonLength] === toParts[commonLength])
  ) {
    commonLength++;
  }

  // 构建相对路径
  const upCount = fromParts.length - commonLength;
  const relativeParts: string[] = [];

  // 添加向上的路径部分
  for (let i = 0; i < upCount; i++) {
    relativeParts.push('..');
  }

  // 添加向下的路径部分
  relativeParts.push(...toParts.slice(commonLength));

  // 返回相对路径
  return relativeParts.join('/');
};

export default relative;
