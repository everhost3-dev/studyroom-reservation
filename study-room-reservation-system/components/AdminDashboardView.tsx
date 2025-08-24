
import React, { useState, useEffect, useCallback } from 'react';
import { Reservation, AttendanceRecord, TimeSlot } from '../types';
import { TIME_SLOTS } from '../constants';
import * as googleScriptService from '../services/googleScriptService';
import Spinner from './common/Spinner';

interface AdminDashboardViewProps {
    onLogout: () => void;
}

const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onLogout }) => {
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [enabledTimeSlots, setEnabledTimeSlots] = useState<{ [key: string]: boolean }>({
        lunch: true, period8: false, dinner: true, study1: true, study2: true
    });

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const { reservations, attendance } = await googleScriptService.getFullData();
            const today = new Date().toISOString().split('T')[0];
            setReservations(reservations.filter(r => r.date === today));
            setAttendanceRecords(attendance);
        } catch (error) {
            console.error("Failed to fetch admin data", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const toggleTimeSlot = (id: string) => {
        setEnabledTimeSlots(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const checkedInUsers = attendanceRecords.filter(r => r.action === 'checkin' && !attendanceRecords.some(co => co.action === 'checkout' && co.studentId === r.studentId && new Date(co.timestamp) > new Date(r.timestamp)));
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><Spinner /> <span className="ml-2">데이터 로딩 중...</span></div>;
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold">📊 관리자 대시보드</h1>
                <button onClick={onLogout} className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors">
                    로그아웃
                </button>
            </div>

            <div className="mb-8 p-6 rounded-lg bg-white dark:bg-gray-800 shadow">
                <h2 className="text-xl font-bold mb-4">시간대 관리</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {TIME_SLOTS.map(slot => (
                        <button key={slot.id} onClick={() => toggleTimeSlot(slot.id)}
                            className={`p-4 rounded-lg border-2 text-center transition-all ${ enabledTimeSlots[slot.id] ? 'bg-green-100 border-green-500 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 border-red-500 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                            <div className="font-medium">{slot.label}</div>
                            <div className="text-sm">{slot.time}</div>
                            <div className="text-xs mt-2">{enabledTimeSlots[slot.id] ? '활성화' : '비활성화'}</div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="p-4 rounded-lg bg-white dark:bg-gray-800 shadow"><p>📅 당일 예약: <span className="font-bold text-2xl">{reservations.length}</span></p></div>
                <div className="p-4 rounded-lg bg-white dark:bg-gray-800 shadow"><p>✅ 총 출석: <span className="font-bold text-2xl">{attendanceRecords.length}</span></p></div>
                <div className="p-4 rounded-lg bg-white dark:bg-gray-800 shadow"><p>👥 현재 학습중: <span className="font-bold text-2xl">{checkedInUsers.length}</span></p></div>
            </div>
            
            <div className="mb-8 p-6 rounded-lg bg-white dark:bg-gray-800 shadow">
                <h2 className="text-xl font-bold mb-4">당일 예약 명단</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-600"><th className="text-left p-2">학번</th><th className="text-left p-2">이름</th><th className="text-left p-2">장소/좌석</th><th className="text-left p-2">시간대</th><th className="text-left p-2">팀원</th></tr>
                        </thead>
                        <tbody>
                            {reservations.map((r, i) => (
                                <tr key={i} className="border-b border-gray-100 dark:border-gray-700">
                                    <td className="p-2">{r.studentId}</td><td className="p-2">{r.name}</td><td className="p-2">{r.location} {r.seat}</td><td className="p-2">{r.timeSlot}</td><td className="p-2 text-xs">{r.teamMembersString || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardView;
