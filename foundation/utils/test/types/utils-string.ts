import type { IsString } from '@ez4/utils';

import { assertType } from '@ez4/utils';

assertType<true, IsString<string>>(true);
assertType<true, IsString<'value' | null | undefined>>(true);
assertType<true, IsString<null>>(true);
assertType<true, IsString<undefined>>(true);
assertType<false, IsString<string | number>>(true);
assertType<false, IsString<number>>(true);
assertType<false, IsString<unknown>>(true);
assertType<false, IsString<never>>(true);
assertType<false, IsString<any>>(true);
