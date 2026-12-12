import { ProfileData } from '../business/profileStorage';

export const FETCH_PROFILE_REQUEST = 'profile/FETCH_REQUEST' as const;
export const FETCH_PROFILE_SUCCESS = 'profile/FETCH_SUCCESS' as const;
export const FETCH_PROFILE_FAILURE = 'profile/FETCH_FAILURE' as const;
export const SAVE_PROFILE_REQUEST = 'profile/SAVE_REQUEST' as const;
export const SAVE_PROFILE_SUCCESS = 'profile/SAVE_SUCCESS' as const;
export const SAVE_PROFILE_FAILURE = 'profile/SAVE_FAILURE' as const;
export const DELETE_PROFILE_REQUEST = 'profile/DELETE_REQUEST' as const;
export const DELETE_PROFILE_SUCCESS = 'profile/DELETE_SUCCESS' as const;
export const DELETE_PROFILE_FAILURE = 'profile/DELETE_FAILURE' as const;

export const fetchProfileRequest = () => ({ type: FETCH_PROFILE_REQUEST });
export const fetchProfileSuccess = (profile: ProfileData | null) => ({ type: FETCH_PROFILE_SUCCESS, payload: profile });
export const fetchProfileFailure = (error: string) => ({ type: FETCH_PROFILE_FAILURE, payload: error });
export const saveProfileRequest = (profile: ProfileData) => ({ type: SAVE_PROFILE_REQUEST, payload: profile });
export const saveProfileSuccess = (profile: ProfileData) => ({ type: SAVE_PROFILE_SUCCESS, payload: profile });
export const saveProfileFailure = (error: string) => ({ type: SAVE_PROFILE_FAILURE, payload: error });
export const deleteProfileRequest = () => ({ type: DELETE_PROFILE_REQUEST });
export const deleteProfileSuccess = () => ({ type: DELETE_PROFILE_SUCCESS });
export const deleteProfileFailure = (error: string) => ({ type: DELETE_PROFILE_FAILURE, payload: error });

export type ProfileAction =
  | ReturnType<typeof fetchProfileRequest>
  | ReturnType<typeof fetchProfileSuccess>
  | ReturnType<typeof fetchProfileFailure>
  | ReturnType<typeof saveProfileRequest>
  | ReturnType<typeof saveProfileSuccess>
  | ReturnType<typeof saveProfileFailure>
  | ReturnType<typeof deleteProfileRequest>
  | ReturnType<typeof deleteProfileSuccess>
  | ReturnType<typeof deleteProfileFailure>;

export type ProfileState = {
  profile: ProfileData | null;
  loading: boolean;
  error: string | null;
};

const initialState: ProfileState = { profile: null, loading: false, error: null };

export default function profileReducer(state = initialState, action: ProfileAction): ProfileState {
  switch (action.type) {
    case FETCH_PROFILE_REQUEST:
    case SAVE_PROFILE_REQUEST:
    case DELETE_PROFILE_REQUEST:
      return { ...state, loading: true, error: null };
    case FETCH_PROFILE_SUCCESS:
    case SAVE_PROFILE_SUCCESS:
      return { ...state, loading: false, profile: action.payload };
    case DELETE_PROFILE_SUCCESS:
      return { ...state, loading: false, profile: null };
    case FETCH_PROFILE_FAILURE:
    case SAVE_PROFILE_FAILURE:
    case DELETE_PROFILE_FAILURE:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}
